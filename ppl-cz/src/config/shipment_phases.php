<?php
defined("WPINC") or die();


return call_user_func(function() {

    $phases = [
        "Order" => "Objednávka",
        "InTransport" => "V přepravě",
        "Delivering" => "Na cestě",
        "PickupPoint" => "Na výdejním místě",
        "Delivered" => "Doručeno",
        "Returning"=> "Na cestě zpět odesílateli",
        "BackToSender" => "Vráceno odesílateli",
        "Canceled" => "Zrušeno",
        "Deleted" => "Zrušeno"
    ];

    // fáze z číselníku PPL API, české názvy výše mají přednost
    $apiPhases = get_transient(pplcz_create_name("shipment_phases"));

    if (!is_array($apiPhases) || defined("PPLCZ_REFRESH"))
    {
        $loaded = null;
        try {
            $cpl = new \PPLCZ\Admin\CPLOperation();
            $loaded = $cpl->getShipmentPhases();
        }
        catch (Exception $ex)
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

    // fáze, které přišly ze sledování zásilek a nebyly v číselníku
    $unknownPhases = get_option(pplcz_create_name("shipment_phases_unknown")) ?: [];

    foreach (array_merge($apiPhases, $unknownPhases) as $code => $name) {
        if (!isset($phases[$code]))
            $phases[$code] = $name ?: $code;
    }

    return $phases;
});
