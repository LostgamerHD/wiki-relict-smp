const ringData = [
  {
    "name": "Lust",
    "color": "#E68AB9",
    "role": "Companion command",
    "identity": "A strategist who weaponizes bonds, observation and delegated combat.",
    "passive": "Breed eligible animals with ordinary food; children mature faster. Charmed companions persist, display hearts and join at half max health.",
    "combo": "A Favorite bond steals 3 max HP and grants 20% healing from damage to the Favorite. Without active potion effects, short Regeneration refreshes. Bitter Farewell transfers inherited buffs to nearby followers for 40s after a bond lasts 30s (90s internal lockout).",
    "abilities": [
      {
        "name": "Obsession",
        "cd": "30s after exit",
        "desc": "Requires Night Vision. Enter the first-person view of a player Favorite or nearest eligible player for up to 60s. Your original location holds a 35 HP anchor; five fully charged unbuffed diamond sword hits can shatter it. Exit on recast, expiry, lost Night Vision or anchor destruction.",
        "key": "C"
      },
      {
        "name": "Favorite",
        "cd": "6s",
        "desc": "Launch a heart at a living target. A live bond inherits compatible beneficial effects at one level lower (minimum I), within 32 blocks. Sneak + cast while bonded to switch Self / Harem. Recast to teleport toward the Favorite, end the bond and suffer Heartbreak.",
        "key": "V"
      },
      {
        "name": "Temptation",
        "cd": "7.5s",
        "desc": "Charm an eligible mob within about 12 blocks. Three active/held companions plus three reserve slots; health is halved on recruitment. Warden, Wither and Ender Dragon are excluded.",
        "key": "Alt C"
      },
      {
        "name": "Harem",
        "cd": "3s",
        "desc": "Recall deployed followers into storage, or aim at a block within 24 blocks to summon them via a heart projectile. Sneak + cast opens roster management. Hold a compatible catalyst to select a formation.",
        "key": "Alt V"
      }
    ],
    "resonances": "Heart Echo: Favorite + amethyst shard scans nearby visible creatures instead of making a bond. Royal Guard (iron ingot), Hunting Pack (feather), Encirclement (chain), Sanctuary (bell)."
  },
  {
    "name": "Greed",
    "color": "#55C984",
    "role": "Resource conversion",
    "identity": "Turn minerals into temporary enhancements, charges and defense. Preparation matters.",
    "passive": "Fortune III and Hero of the Village III; eligible potion effects and the stored Ring can be retained on death.",
    "combo": "Iron grants Strength II + Resistance I; gold grants Speed II + Jump Boost II; emerald grants Haste II + Emerald Guard; diamond grants one charge. Each mineral extends buffs by 12.5s, up to 300s per effect. Store up to 64 per mineral; spend 2 charges for Avarice or 1 for Imperishable.",
    "abilities": [
      {
        "name": "Materialism",
        "cd": "90–120s",
        "desc": "Sneak + cast opens ore storage. Normal cast consumes stocked iron, gold and emerald for time-limited buffs, and diamonds for charges (maximum 8). One mineral type: 90s cooldown; several: 120s.",
        "key": "C"
      },
      {
        "name": "Avarice",
        "cd": "12s · 2 charges",
        "desc": "Wardblast is a 40-block beam with damage, knockback, brief blindness and healing per successful hit. Base damage 11 HP; heal 4 HP.",
        "key": "V"
      },
      {
        "name": "Imperishable",
        "cd": "15s · 1 charge",
        "desc": "Create a mineral shell for 45s. Active mineral buffs determine coating layers, with a diamond layer included. Base shell damage reduction is capped at 25%; full shell adds Warden-like sensory changes.",
        "key": "Alt C"
      },
      {
        "name": "Reclamation",
        "cd": "1.5s",
        "desc": "Convert active shell into four throwable mineral shards. Recast fires one at a time; each hit deals 8 HP. Sacrifice the remaining defense for ranged pressure.",
        "key": "Alt V"
      }
    ],
    "resonances": "Crystal Guard (amethyst), Refraction (prismarine shard), Unyielding (deepslate)."
  },
  {
    "name": "Wrath",
    "color": "#E66B49",
    "role": "Flame pursuit",
    "identity": "A mobile aggressor who pressures enemies with fire, terrain and explosions.",
    "passive": "While holding the Ring, sneak when burning/in lava: clear fire, heal 2 HP and replenish 2 food (15s lockout). Nearby furnaces process faster when carried.",
    "combo": "Grievance aimed downward creates Cinder Lift for aerial Retribution. Fireball pressures enemies into moving; Rampage closes distance. Fire resistance and terrain affect value.",
    "abilities": [
      {
        "name": "Grievance",
        "cd": "6s",
        "desc": "Fire breath hits a cone (5-block base range, 3 HP). Look steeply downward for Cinder Lift. Flint and Steel boosts breath to 8-block range and 8 HP or enhances lift; consumes 10 durability and has 4s item cooldown.",
        "key": "C"
      },
      {
        "name": "Rampage",
        "cd": "6s",
        "desc": "Dash along aim direction, striking targets in the path with fire and knockback. Base hit 4 HP; burn for four seconds.",
        "key": "V"
      },
      {
        "name": "Fireball",
        "cd": "10s",
        "desc": "Launch an explosive flame projectile. Sneak + cast creates a stationary starting projectile. Material and terrain variants alter projectile form, damage distribution or displacement.",
        "key": "Alt C"
      },
      {
        "name": "Retribution",
        "cd": "10s",
        "desc": "Cast while airborne to dive down and explode when landing; fall distance is suppressed during descent. Use elevation from Cinder Lift or terrain.",
        "key": "Alt V"
      }
    ],
    "resonances": "Cataclysm: cast Fireball on magma. Water replaces Fireball with Steam Burst. Combustion: Rampage while burning."
  },
  {
    "name": "Pride",
    "color": "#D5B45B",
    "role": "Spatial domination",
    "identity": "Bait a strike, bind the enemy and choose whether to draw them close or cast them away.",
    "passive": "2×2 pickaxe/shovel mining; sneak for precision.",
    "combo": "Reprisal → Edict → Sovereign’s Grasp → Subjugation. Grasp roots walking, but external movement remains possible. Edict and Subjugation primarily reposition rather than directly damage.",
    "abilities": [
      {
        "name": "Reprisal",
        "cd": "15s · 2.5s on counter",
        "desc": "A 25-tick (1.25s) counter stance. Incoming qualifying damage is canceled; attacker takes 4 HP and receives debuffs. You relocate behind the attacker; success primes empowered Edict and shortens the cooldown.",
        "key": "C"
      },
      {
        "name": "Edict",
        "cd": "6s",
        "desc": "Launch a golden hand that catches, grips briefly and pulls a target toward Pride. A timely Reprisal strengthens the pull; a bound target can still be pulled.",
        "key": "V"
      },
      {
        "name": "Sovereign’s Grasp",
        "cd": "8s",
        "desc": "Shoot a golden fist that explodes on impact or at path end. 6 HP base damage in a 5.5-block radius with line-of-sight checks. Golden restraints set walking speed to zero for 3s; explosion preserves existing velocity.",
        "key": "Alt C"
      },
      {
        "name": "Subjugation",
        "cd": "6s",
        "desc": "Launch a golden palm to displace a target away and force their view downward. Can move enemies already bound by Sovereign’s Grasp and intercept compatible projectiles.",
        "key": "Alt V"
      }
    ],
    "resonances": "Golden Chains (chain), Extended Authority (amethyst), Imperial Boundary (obsidian underfoot), Sovereign Deflection (compatible projectile)."
  },
  {
    "name": "Sloth",
    "color": "#91BED7",
    "role": "Wind mobility",
    "identity": "Choose engagement distance with vertical movement, juggling and interruption.",
    "passive": "Faster horses (+25% mounted speed), boats and minecarts; carried Ring reduces crossbow charging time by about one third.",
    "combo": "Gale → Updraft → Cloud Crash → Cloud Dash. Updraft has a special recast window, even while the normal cooldown is active.",
    "abilities": [
      {
        "name": "Cloud Dash",
        "cd": "8s",
        "desc": "Dash along aim direction; close-range collisions deal 4 HP and move the target. Wind movement can be boosted after Updraft. Feather variant favors evasion over damage.",
        "key": "C"
      },
      {
        "name": "Updraft",
        "cd": "12s",
        "desc": "Launch nearby enemies upward, including a recently marked Gale target in range. Recast within a 20-tick window for Cloud Crash, slamming caught enemies down.",
        "key": "V"
      },
      {
        "name": "Whirl",
        "cd": "20s",
        "desc": "Release a moving tornado (12-block base path) that lifts and then slams the first target; applies a brief strong slow.",
        "key": "Alt C"
      },
      {
        "name": "Gale",
        "cd": "8s",
        "desc": "Fire a wind blade with 12-block range and 4 HP base hit. Launch the victim upward and slightly outward; mark them for an Updraft follow-up. Baseline launches rather than pulling inward.",
        "key": "Alt V"
      }
    ],
    "resonances": "Windrunner (falling), Thermal Ascension (lit campfire), Scattered Flame (intercept a Wrath projectile with Gale)."
  },
  {
    "name": "Gluttony",
    "color": "#91B75A",
    "role": "Affliction sustain",
    "identity": "Convert hunger and harmful status effects into pressure over drawn-out fights.",
    "passive": "Extra saturation; 25% chance of one bonus cooked food when collected from smelting. Full hunger triggers absorption and drops hunger to 19. Some harmful foods are inverted.",
    "combo": "Acid Reflux stores two distinct harmful types. Newly stored Poison/Wither → Regeneration; Weakness → Strength; Slowness → Speed; Fatigue → Haste; Hunger → Saturation; Blindness/Darkness → Night Vision; Levitation → Slow Falling. Reversal lasts 5s at level I; no repeated reversal until eviction/reset. Water clears storage.",
    "abilities": [
      {
        "name": "Ravenous Maw",
        "cd": "12s",
        "desc": "Manifest a maw (5-block reach, 6 HP) that pulls enemies inward. Costs 2 food; hits restore food and reduce this slot’s cooldown.",
        "key": "C"
      },
      {
        "name": "Binge",
        "cd": "12s",
        "desc": "Enter Ravenous for up to 10s; gain jump boost and three lunges. Hit to establish prey, then recast to pounce; successful lunge costs one of three. Attacks replenish food; every third hit grants feast bonuses.",
        "key": "V"
      },
      {
        "name": "Vomit",
        "cd": "15s",
        "desc": "Breathe a frontal cone, dealing 3 HP base damage and applying stored afflictions on successful hits. Normal reach 4.5 blocks. Stored effects normally persist. Drinking plain water clears storage.",
        "key": "Alt C"
      },
      {
        "name": "Fangs",
        "cd": "12s",
        "desc": "Summon evoker fangs along an aimed line; sneak for a circular pattern. Successful hits transmit stored afflictions.",
        "key": "Alt V"
      }
    ],
    "resonances": "Acid Infusion (brewing stand with water potions), Expanding Hunger (amethyst), Insatiable Maw (sponge temporarily raises storage to four), Digestive Pool (honey bottle)."
  },
  {
    "name": "Envy",
    "color": "#AA8BCE",
    "role": "Form adaptation",
    "identity": "Switch between agile Spider terrain control and sturdy Golem melee.",
    "passive": "Extra +2 block interaction reach while carrying the Ring. Spider climbs walls; Spider scale −15%, Golem scale +15%.",
    "combo": "Spider venom/web → Transmutation → Golem uppercut/slam. Use Golem Adaptation then Transmutation to Spider for an escape.",
    "abilities": [
      {
        "name": "Transmutation",
        "cd": "5s",
        "desc": "Switch between Spider and Golem. Golem expansion is blocked if space is cramped. Cast after Mimicry or Adaptation within the combo window for a form-specific movement follow-up.",
        "key": "C"
      },
      {
        "name": "Mimicry",
        "cd": "10s",
        "desc": "Spider: venom shot, 14-block reach, 3 HP and Poison. Golem: close-range uppercut, 4-block range, 6 HP and upward launch.",
        "key": "V"
      },
      {
        "name": "Adaptation",
        "cd": "10s",
        "desc": "Spider: Speed III for 4s. Golem: brace for 3s with +0.25 knockback resistance. Use to escape or hold ground.",
        "key": "Alt C"
      },
      {
        "name": "Metamorphosis",
        "cd": "15s",
        "desc": "Spider: web projectile, 8-block reach, consumes one string. Golem: area ground slam, 4.5-block radius, 7 HP, outward/upward displacement.",
        "key": "Alt V"
      }
    ],
    "resonances": "Iron Carapace (iron ingot), Living Fortress (iron block), Weaver’s Trap (cobweb), Wall Hunter (wall contact)."
  }
];
