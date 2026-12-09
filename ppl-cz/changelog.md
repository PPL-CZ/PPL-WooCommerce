# 1.0.11
- úprava filtrace metod dopravy
- oprava přepočtu při výběru jiné měny
# 1.0.12
- odstranění bank account
- opravy
# 1.0.13
- oprava problému s výběrem u mapy při změně země
- oprava chování naplánovaných akcí
- drobné opravy
# 1.0.14
- možnost určení výdejního místa u produktu a kategorie
# 1.0.15
- oprava stahování souboru v případě problému stahování souboru
# 1.0.16
- oprava příplatku na dobírku v případě různých měn a DPH
# 1.0.17
- oprava hlášky v rácmi chybějících nebo špatných údajů
# 1.0.18
- upravení chování košíku a pokladny v react komponentách
# 1.0.19
- v případě, že je doprava zdarma, je vypsáno "zdarma" u ppl dopravy
- změna názvu ident. údajů pro napojení na ppl.cz api
# 1.0.20
- přepočítávání dph, pokud je $shipment->is_taxable() (issue: 2);
- odstranění warningu (isset místo @) (issue: 5, 6, 7, 8)
# 1.0.21
- možnost ceny dopravy podle váhy
# 1.0.22
- možnost povolení/zakázání mapy v rámci dopravy či globálně
- možnost odeslání info o pluginu
# 1.0.23
- oprava uložení výdejního místa v novém košíku
# 1.0.24
- oprava inicializace pluginu
# 1.0.25
- úprava logování
# 1.0.26
- chybějící kontakt ve vytištěném labelu
# 1.0.27
- zrušení svozu
# 1.0.28
- uhlazení logování
- chování smart v případě, že zona je nastavená na "všude"
# 1.0.29
- přidání informaci v ramci logu u objednávky 
- fix výpočtu ceny dopravy
# 1.0.30
- odstranění svozu v rámci gridů mimo objednávky
# 1.0.31
- přidání řazení objednávek pro tisk
# 1.0.32
- přizpůsobení pluginu stripe, změny stavu objednávek na základě změn stavu zásilky
# 1.0.33
- angličtina v rámci košíku, stavy zásilky volány pomocí do_action - více v action.md
# 1.0.34
- přidána nová dodací metoda SBOX - Dodání do parcelboxu (jen)
- pro tisk možnost vybrat stavy objednávek, které budou zahrnuty
- v tabulce je zobrazena informace o neukončných balíčcích (vytvořeny, ale neobjednány u PPL.CZ)
- přidána kontrola balíku podle velikost a počtu a možnost u produktu nastavit, že lze poslat více balíky
- kontrola velikost jména zákazníka (kontaktu)
# 1.0.35
- přidány další země pro výběr dopravy do parcelboxu/parcelshopu
# 1.0.36
- úprava velikost phase_label, status_label
# 1.0.37
- možnost sledování i stavu Canceled (Deleted)
# 1.0.38
- pro zjištění reference pro zásilku se používá filtr `pplcz_package_reference` (viz action.md) nebo get_order_number
- upřesnění validací
# 1.0.39
- přidána metoda clear_log_hash do LogV1RestController.php pro mazání hashe souvisejícího s aktuálně mazaným logem
- upraveno generování štítků
- upraveno chování košíku (woo komponenty)
# 1.0.40
- doplnění zobrazení chyb při generování štítku
- přidány obrázky pro woo components
- validace vydejního místa v košíku
- přidání logování
# 1.0.41
- úprava validace výdejního místa v košíku
# 1.0.42
- oprava "properties" u komponenty
- znemožnění výběru ParcelBoxu v případě Německa
# 1.0.43
- v případě, že je vybrán parcelbox v Německu, je navíc vyžadované postident Id pro doručení.
- # 1.0.44
- oprava minor bugů, úprava ppl api url
- # 1.0.45
- oprava parsrování location
- # 1.0.46
- oprava column cod_value
- # 1.0.47
- oprava chování gridu v ramci svozu a batche
- # 1.0.48
- umožnění dobírky v CZK i na Slovensko, pokud má slovenský eurový účet
- oprava formátu pri serializaci/deserializaci (php 8.5.*)
- # 1.1.1
- přidání možnosti výběru staré a nové mapy. U novych klientů jen nové mapy
- # 1.1.2
- přidání PPL Parcel Business (lze použít pouze v administraci)
- oprava chování při editaci samotné objednávky
- # 1.1.3
- oprava chování mapy při zobrazení na mobilu při překryvu ovládacími prvky UI
- úprava stranky mapy
- # 1.1.4
- událost zásilky bez fáze už neoznačí zásilku jako zrušenou, zásilka zůstává aktivní (fáze None) a dál se synchronizuje
- fáze zásilek se načítají z číselníku PPL API, nově zjištěná fáze ze sledování (i z číselníku) se uloží a při prvním výskytu zapne její sledování
- oprava chyby 500 na děkovné stránce s neexistujícím číslem objednávky
- změna stavu objednávky podle fáze zásilky se provede jen jednou a nevrací uzavřené objednávky (dokončené, zrušené, vrácené) zpět
- oprava chyby 500 při opakované přípravě, změně pořadí nebo přidání zásilek do uzamčené dávky, chyba se zobrazí v administraci a do uzamčené dávky se zásilky nepřidají
- možnost odemknout zásilky dávky, která se do PPL neodeslala, a objednat je znovu