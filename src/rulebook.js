export const rulebook = {
  cs: {
    intro: 'ALBATROS je komunitní anarchistický Minecraft server. Hráči si sami řeší politiku, obchod, územní spory, diplomacii a války. Administrace zasahuje kvůli férové hře, bezpečnosti hráčů a účtů a provozu serveru.',
    rules: [
      {
        title: 'Cheaty a neférová výhoda',
        text: 'Je zakázáno používat cheaty, upravené klienty, resource packy, skripty nebo makra, které odhalují skryté informace, hrají za vás nebo vám dávají neférovou výhodu.',
        examples: [
          'Zakázané jsou například X-ray, freecam, radar zobrazující skryté hráče, killaura, automatické míření, autoclicker, nelegální létání a makro, které za vás opakovaně útočí nebo těží.',
          'Povolené jsou například shadery, úpravy rozhraní a přemapování kláves, pokud nemění herní mechaniky ani neukazují běžně skryté informace.',
          'Při nejistotě se zeptejte administrace před použitím. Zákaz freecamu platí i při průzkumu, hledání základen nebo pořizování záběrů během hry.',
        ],
      },
      {
        title: 'Duplikování, exploity a farmy',
        text: 'Je zakázáno úmyslně duplikovat předměty, které lze sebrat, uskladnit, předat nebo použít jako zásobu. Stejně tak je zakázáno zneužívat chyby hry nebo serveru k získání předmětů či jiné výhody. Pokud při hře objevíte chybu, přestaňte ji využívat a nahlaste ji administraci soukromě.',
        examples: [
          'Běžné farmy, redstone a TNT stroje jsou povolené. TNT vytvořené jako součást stroje lze použít, pokud v něm rovnou vybuchuje a hráči si z něj nevytvářejí zásobu.',
          'Duplikování diamantů, shulkerů nebo jejich obsahu je zakázané. Pravidlo platí i při předání duplikátů spoluhráči nebo jejich schování na později.',
        ],
      },
      {
        title: 'Připojení, účty a obcházení banu',
        text: 'Noví hráči se mohou připojit bez předchozího souhlasu administrace. Kamarády můžete pozvat přímo. Je zakázáno vydávat se za jiného hráče, přihlašovat se pod jeho identitou, půjčovat účet zabanovanému hráči nebo obcházet ban přes jiný účet.',
        examples: [
          'Přihlášení přes druhý účet během banu je další porušení. Administrace může takový účet zablokovat, aby původní ban zůstal účinný.',
        ],
      },
      {
        title: 'PvP, nájezdy a územní spory',
        text: 'Běžné PvP, krádeže, nájezdy, ničení staveb, stavění vlajek a územní spory jsou součástí hry. Při těchto akcích dál platí pravidla pro cheaty, exploity, chování a provoz serveru. Zvláštní ochrana místa nebo akce platí, pokud ji administrace veřejně vyhlásí.',
        examples: [
          'Najít základnu průzkumem a podniknout nájezd běžnými prostředky je povolené.',
          'Najít ji pomocí freecamu nebo proniknout dovnitř zneužitím chyby je zakázané.',
          'Vlajka na cizí základně je herní gesto. Případné uznání státu nebo evidování hranic se řídí pravidly registru států.',
        ],
      },
      {
        title: 'Chování vůči hráčům',
        text: 'Herní rivalita, kritika a vyjednávání jsou povolené. Zakázané jsou výhrůžky mimo hru, cílené obtěžování, zveřejňování soukromých údajů, diskriminační útoky a spam.',
        examples: [
          'Požadavek na stažení vlajky pod hrozbou herního nájezdu patří do diplomacie hráčů.',
          'Výhrůžka skutečnou újmou nebo zveřejnění cizí adresy či soukromých údajů je porušení pravidel.',
          'Spor s hráčem řešte ve hře nebo soukromým hlášením. Veřejný chat neslouží k organizování obtěžování.',
        ],
      },
      {
        title: 'Výkon a stabilita serveru',
        text: 'Je zakázáno úmyslně způsobovat lag, shazovat server, zahlcovat příkazy nebo udržovat v chodu zařízení, u kterého vás administrace upozornila na vážný dopad na výkon.',
        examples: [
          'Fungující farma je povolená. Pokud opakovaně způsobuje výrazný lag, vypněte ji a upravte ji před dalším spuštěním.',
          'Lag stroj nebo úmyslné opakování postupu, který server shazuje, je porušení pravidel.',
        ],
      },
      {
        title: 'Postup světem a společné akce',
        text: 'Respektujte vyhlášená omezení u společných akcí. Výprava za Ender drakem je plánovaná až po Vánocích. Do té doby se drak nezabíjí bez schválení administrace. Stavění osad a měst poblíž spawnu je doporučení. Hranice světa je nastavená na 10 000 bloků.',
      },
      {
        title: 'Obcházení pravidel a pravomoc administrace',
        text: 'Administrace si vyhrazuje právo zasáhnout i v případě, kdy jednání výslovně neporušuje doslovné znění konkrétního bodu, pokud prokazatelně obchází účel pravidla nebo stejným způsobem ohrožuje férovou hru, bezpečnost hráčů či provoz serveru.',
        examples: [
          'Zákaz duplikace platí i v případě, že duplikované předměty za vás uschová spoluhráč.',
          'Využívat nový způsob, jak obejít ban nebo napodobit efekt zakázaného cheatu, lze řešit i před doplněním jeho názvu do pravidel.',
          'Pokud hrozí okamžitá škoda, administrace může omezit přístup, vypnout zařízení nebo odebrat předměty do prověření. Formální varování se zapíše po posouzení případu.',
        ],
        note: 'Admin nebo majitel, který se účastní herního sporu, v něm vystupuje jako hráč. Správní zásah se posuzuje podle stejných pravidel pro všechny.',
      },
    ],
    sanctions: 'Varování a tresty',
    sanctionIntro: 'Formální varování se zapisuje společně s odpovídajícím banem. Tato stupnice platí i pro potvrzené použití cheatů.',
    warningColumn: 'Zapsané varování',
    penaltyColumn: 'Postih',
    warning: 'varování',
    days: 'dní banu',
    permanent: 'Trvalý ban',
    incidentHeading: 'Jeden incident, jedno varování',
    incidentText: 'Jeden potvrzený incident znamená jedno varování, i když anti-cheat při stejné události zaznamená více typů podezřelého chování. Administrace posoudí související záznamy společně. Samotný počet automatických detekcí neurčuje postih. Další důkaz ke stejnému případu se přidá k jeho záznamu. Nové samostatné porušení se posuzuje jako nový případ.',
    examplesHeading: 'Příklady postihů',
    examples: [
      ['V jednom nájezdu se potvrdí X-ray, freecam a autoclicker. Hráč ještě nemá varování.', 'Jeden incident. 1. varování a 5 dní banu.'],
      ['Po návratu z prvního banu se potvrdí nový případ duplikace.', '2. varování a 10 dní banu. Duplikáty může administrace odebrat.'],
      ['Hráč se dvěma varováními zkusí obejít ban přes druhý účet.', 'Samostatný případ. 3. varování a 15 dní banu.'],
      ['Hráč se třemi varováními se dopustí dalšího potvrzeného porušení.', '4. varování a trvalý ban.'],
      ['Anti-cheat opakovaně označí hráče, ale prověření nepotvrdí porušení.', 'Bez varování a bez banu.'],
    ],
    privacyHeading: 'Soukromí a odvolání',
    privacy: 'Informace o konkrétních postizích řeší administrace soukromě s dotčeným hráčem. Jména potrestaných hráčů, důvody jejich postihů ani důkazy se veřejně nezveřejňují.',
    appeal: 'O přezkoumání postihu lze požádat soukromě přes Discord. Uveďte herní nick, přibližný čas a okolnosti případu.',
    discord: 'Discord ALBATROS',
  },
  en: {
    intro: 'ALBATROS is a community-run Minecraft anarchy server. Players handle politics, trade, territorial disputes, diplomacy and wars in-game. Staff step in to protect fair play, player and account safety, and server operations.',
    rules: [
      {
        title: 'Cheats and unfair advantages',
        text: 'Using cheats, modified clients, resource packs, scripts or macros that reveal hidden information, play for you or give you an unfair advantage is prohibited.',
        examples: [
          'Prohibited examples include X-ray, freecam, radar that reveals hidden players, kill aura, aim assist, autoclickers, unauthorised flight and macros that attack or mine repeatedly on your behalf.',
          'Shaders, interface changes and key remapping are allowed if they preserve game mechanics and keep hidden information concealed.',
          'If you are unsure, ask staff first. Freecam is prohibited during scouting, searches for bases and in-game recording.',
        ],
      },
      {
        title: 'Duplication, exploits and farms',
        text: 'Intentionally duplicating items that can be picked up, stored, transferred or stockpiled is prohibited. Exploiting game or server bugs to obtain items or another advantage is also prohibited. If you discover a bug during play, stop exploiting it and report it to staff privately.',
        examples: [
          'Ordinary farms, redstone and TNT machines are allowed. A machine may create TNT that detonates directly as part of its operation, provided players cannot stockpile the TNT from it.',
          'Duplicating diamonds, shulker boxes or their contents is prohibited. Giving duplicates to a teammate or hiding them for later is also covered.',
        ],
      },
      {
        title: 'Joining, accounts and ban evasion',
        text: 'New players can join without prior staff approval. You can invite friends directly. Impersonating another player, signing in under their identity, lending an account to a banned player or evading a ban through another account is prohibited.',
        examples: [
          'Joining on a second account during a ban is a separate violation. Staff may block that account to enforce the original ban.',
        ],
      },
      {
        title: 'PvP, raids and territorial disputes',
        text: 'Ordinary PvP, theft, raids, destruction of builds, placing flags and territorial disputes are part of the game. The rules on cheats, exploits, conduct and server stability apply during these activities. Staff may publicly announce special protection for a place or event.',
        examples: [
          'Finding a base through normal scouting and raiding it with ordinary game mechanics is allowed.',
          'Using freecam to find a base or exploiting a bug to get inside is prohibited.',
          'A flag placed on another group’s base is an in-game gesture. Recognition of states and recording of borders follow the state registry’s requirements.',
        ],
      },
      {
        title: 'Conduct towards other players',
        text: 'In-game rivalry, criticism and negotiation are allowed. Real-world threats, targeted harassment, disclosure of private information, discriminatory abuse and spam are prohibited.',
        examples: [
          'Demanding the removal of a flag under threat of an in-game raid is part of player diplomacy.',
          'Threatening real-world harm or publishing someone else’s address or private information breaks the rules.',
          'Handle disputes through gameplay or a private report. Using public chat to organise harassment is prohibited.',
        ],
      },
      {
        title: 'Server performance and stability',
        text: 'Deliberately causing lag, crashing the server, flooding commands or continuing to run a device after staff have warned you that it seriously affects performance is prohibited.',
        examples: [
          'An ordinary farm is allowed. If it repeatedly causes severe lag, switch it off and adjust it before restarting it.',
          'Building a lag machine or deliberately repeating an action that crashes the server breaks the rules.',
        ],
      },
      {
        title: 'World progression and shared events',
        text: 'Follow announced restrictions for shared events. The Ender Dragon expedition is planned for after Christmas. Until then, killing the dragon requires staff approval. Building settlements and towns near spawn is a recommendation. The world border is set to 10,000 blocks.',
      },
      {
        title: 'Rule evasion and staff authority',
        text: 'Staff reserve the right to intervene even when an action does not explicitly violate the wording of a particular rule, if it demonstrably circumvents the purpose of that rule or poses an equivalent risk to fair play, player safety or server operations.',
        examples: [
          'Having a teammate store duplicated items on your behalf is covered by the duplication rule.',
          'Staff can respond to a new method of evading a ban or reproducing the effect of a banned cheat before that method is named in the rules.',
          'If there is an immediate risk of harm, staff may restrict access, switch off a device or remove items pending review. A formal warning is recorded after the case is assessed.',
        ],
        note: 'An administrator or owner taking part in an in-game dispute acts as a player. Administrative decisions follow the same rules for everyone.',
      },
    ],
    sanctions: 'Warnings and penalties',
    sanctionIntro: 'A formal warning is recorded together with the corresponding ban. This scale also applies to confirmed cheating.',
    warningColumn: 'Recorded warning',
    penaltyColumn: 'Penalty',
    warning: 'Warning',
    days: 'day ban',
    permanent: 'Permanent ban',
    incidentHeading: 'One incident, one warning',
    incidentText: 'One confirmed incident counts as one warning, even if anti-cheat flags several types of suspicious behaviour during the same event. Staff review related records together. The number of automated detections alone does not determine the penalty. Further evidence concerning the same incident is added to that case. A separate violation is assessed as a new case.',
    examplesHeading: 'Penalty examples',
    examples: [
      ['X-ray, freecam and an autoclicker are confirmed in the same raid. The player has no prior warnings.', 'One incident. Warning 1 and a 5-day ban.'],
      ['A separate case of duplication is confirmed after the player returns from their first ban.', 'Warning 2 and a 10-day ban. Staff may remove the duplicates.'],
      ['A player with two warnings tries to evade a ban using a second account.', 'A separate incident. Warning 3 and a 15-day ban.'],
      ['A player with three warnings commits another confirmed violation.', 'Warning 4 and a permanent ban.'],
      ['Anti-cheat flags a player repeatedly, but the review does not confirm a violation.', 'No warning or ban.'],
    ],
    privacyHeading: 'Privacy and appeals',
    privacy: 'Staff handle specific penalties privately with the affected player. The names of sanctioned players, the reasons for their penalties and the evidence are kept private.',
    appeal: 'You can ask for a review privately through Discord. Include your Minecraft username, the approximate time and the circumstances.',
    discord: 'ALBATROS Discord',
  },
};
