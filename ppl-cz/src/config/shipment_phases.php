<?php
defined("WPINC") or die();

// fáze z číselníku PPL API
return call_user_func(function() {

    $apiPhases = get_transient(pplcz_create_name("shipment_phases"));

    if (!is_array($apiPhases) || defined("PPLCZ_REFRESH"))
    {
        $loaded = null;
        try {
            $cpl = new \PPLCZ\Admin\CPLOperation();
            $loaded = $cpl->getShipmentPhases();
        }
        catch (\Throwable $ex)
        {
        }

        if ($loaded) {
            $apiPhases = $loaded;
            set_transient(pplcz_create_name("shipment_phases"), $apiPhases);
        }
        else if (!is_array($apiPhases)) {
            // při nedostupném API to zkusíme znovu za hodinu
            $apiPhases = [];
            set_transient(pplcz_create_name("shipment_phases"), $apiPhases, HOUR_IN_SECONDS);
        }
    }

    return $apiPhases;
});
