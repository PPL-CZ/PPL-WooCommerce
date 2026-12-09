<?php
namespace PPLCZ\Setting;

use PPLCZ\Model\Model\SyncPhasesModel;

class PhaseSetting
{
    public static function setPhase($key, $watch, $orderState)
    {
        // nastavení od uživatele je rozhodnutí o fázi, automatické sledování ho už nepřepíše
        self::markPhaseSeen($key);

        if ($watch || $orderState) {
            add_option(pplcz_create_name("watch_phases_{$key}"), !!$watch) || update_option(pplcz_create_name("watch_phases_{$key}"), !!$watch);
            add_option(pplcz_create_name("watch_phases_{$key}_orderState"), $orderState) || update_option(pplcz_create_name("watch_phases_{$key}_orderState"), $orderState);
        }
        else {
            delete_option(pplcz_create_name("watch_phases_{$key}"));
            delete_option(pplcz_create_name("watch_phases_{$key}_orderState"));
        }
    }

    public static function setMaxSync($value)
    {
        add_option(pplcz_create_name("watch_phases_max_sync"), intval($value) ?: 200) || update_option(pplcz_create_name("watch_phases_max_sync"), intval($value) ?: 200);
    }


    /**
     * Fáze, které plugin zná odjakživa, jejich sledování si nastavuje uživatel
     */
    const BASE_PHASES = [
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

    private static $phaseTitles = null;

    /**
     * Základní fáze, fáze z číselníku API a fáze zjištěné ze sledování, české názvy mají přednost
     *
     * @param bool $refresh znovu načíst (a při PPLCZ_REFRESH obnovit číselník z API)
     */
    public static function getPhaseTitles($refresh = false)
    {
        if (!$refresh && self::$phaseTitles !== null)
            return self::$phaseTitles;

        $phases = self::BASE_PHASES;

        $apiPhases = include __DIR__ . '/../config/shipment_phases.php';
        foreach ($apiPhases as $code => $name) {
            if (!isset($phases[$code]))
                $phases[$code] = $name ?: $code;
        }

        $unknownPhases = get_option(pplcz_create_name("shipment_phases_unknown")) ?: [];
        foreach ($unknownPhases as $code => $name) {
            if (!isset($phases[$code]))
                $phases[$code] = $code;
        }

        return self::$phaseTitles = $phases;
    }

    /**
     * Fázi mimo základní si zapamatujeme jako už viděnou
     *
     * @return bool true, pokud ji vidíme poprvé
     */
    private static function markPhaseSeen($code)
    {
        if (!$code || array_key_exists($code, self::BASE_PHASES))
            return false;

        $name = pplcz_create_name("shipment_phases_unknown");
        $seenPhases = get_option($name) ?: [];
        if (array_key_exists($code, $seenPhases))
            return false;

        $seenPhases[$code] = $code;
        add_option($name, $seenPhases) || update_option($name, $seenPhases);
        self::$phaseTitles = null;
        return true;
    }

    /**
     * Fázi, kterou vidíme ve sledování poprvé (a není mezi základními ani ji uživatel nenastavil), zapneme ke sledování,
     * aby se zásilka dál synchronizovala. I když je v číselníku API. Stav objednávky nemění, dokud si to uživatel nenastaví.
     */
    public static function addUnknownPhase($code)
    {
        if (self::markPhaseSeen($code))
            self::setPhase($code, true, null);
    }

    public static function getPhases()
    {
        $phases = self::getPhaseTitles();
        unset($phases['Deleted']);

        $phases = array_map(function ($item, $key) {
            $output = new \PPLCZ\Model\Model\ShipmentPhaseModel();
            $output->setCode($key);
            $output->setTitle($item);
            $output->setWatch(!!get_option(pplcz_create_name("watch_phases_{$key}")));
            $output->setOrderState(get_option(pplcz_create_name("watch_phases_{$key}_orderState")) ?: null);
            return $output;
        }, $phases, array_keys($phases));

        $maxSync = get_option(pplcz_create_name("watch_phases_max_sync"));
        $maxSync = intval($maxSync) ?: 200;

        $sync = new SyncPhasesModel();

        $sync->setPhases($phases);
        $sync->setMaxSync($maxSync);

        return $sync;
    }
}