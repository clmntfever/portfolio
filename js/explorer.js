(function() {
  var root = document.querySelector("[data-mx]");
  if (!root) return;
  var TABS = [ {
    label: "Raw Materials",
    items: [ {
      t: "Lithium",
      d: "Lithium powers lithium-ion batteries for EVs, energy storage, and electronics. Trusted price data help producers and buyers meet rising demand in the global clean energy transition.",
      rel: [ {
        t: "Cathode",
        d: "Cathodes define battery energy density, safety, and life. They power high-performance EVs and storage, making them a core focus for innovation and supply."
      }, {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "BESS",
        d: "Battery Energy Stationary Storage stores and deliver renewable power. BESS stabilises grids and supports the clean energy transition."
      } ]
    }, {
      t: "Copper",
      d: "Copper’s conductivity makes it vital for EV wiring, motors, and batteries. Market data supports smarter procurement in clean tech supply chains.",
      rel: [ {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "EV Charging",
        d: "EV charging networks support mass adoption of electric vehicles. Reliable infrastructure boosts electrification and user convenience."
      }, {
        t: "BESS",
        d: "Battery Energy Stationary Storage stores and deliver renewable power. BESS stabilises grids and supports the clean energy transition."
      } ]
    }, {
      t: "Cobalt",
      d: "Cobalt is essential for high-performance EV and portable electronic devices. Accurate cobalt prices and market data help secure supply and manage risk amid surging demand for cleaner technology.",
      rel: [ {
        t: "Cathode",
        d: "Cathodes define battery energy density, safety, and life. They power high-performance EVs and storage, making them a core focus for innovation and supply."
      }, {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "Portables",
        d: "Portable devices from mobiles to power tools use lithium-ion batteries. This sector drives demand beyond EVs and grid storage."
      } ]
    }, {
      t: "Nickel",
      d: "Nickel boosts energy density in lithium-ion batteries for EVs and storage. Market intelligence helps navigate supply shifts in this critical clean energy mineral market.",
      rel: [ {
        t: "Cathode",
        d: "Cathodes define battery energy density, safety, and life. They power high-performance EVs and storage, making them a core focus for innovation and supply."
      }, {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "Battery & Gigafactory",
        d: "Battery demand from EVs, BESS and more is driving growth in gigafactories and output. This data informs supply‑demand trends, pricing, and outlooks for Li‑ion and Na‑ion."
      } ]
    }, {
      t: "Natural Graphite",
      d: "Natural graphite enables efficient energy storage in lithium-ion batteries. Its conductivity powers EVs and energy storage. Reliable data strengthens supply chain strategies.",
      rel: [ {
        t: "Synthetic Graphite",
        d: "Synthetic graphite delivers consistent quality in EV and storage batteries. Accurate data supports scaling production to meet the fast-growing clean energy battery market."
      }, {
        t: "Anode",
        d: "Anodes are central to lithium-ion battery performance and lifespan. Reliable anode materials ensure quality and output in EVs and BESS."
      }, {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      } ]
    }, {
      t: "Synthetic Graphite",
      d: "Synthetic graphite delivers consistent quality in EV and storage batteries. Accurate data supports scaling production to meet the fast-growing clean energy battery market.",
      rel: [ {
        t: "Natural Graphite",
        d: "Natural graphite enables efficient energy storage in lithium-ion batteries. Its conductivity powers EVs and energy storage. Reliable data strengthens supply chain strategies."
      }, {
        t: "Anode",
        d: "Anodes are central to lithium-ion battery performance and lifespan. Reliable anode materials ensure quality and output in EVs and BESS."
      }, {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      } ]
    }, {
      t: "Rare Earths",
      d: "Rare earths are used in magnets and motors in EVs and renewables. Market data helps navigate supply challenges in the clean energy sector.",
      rel: [ {
        t: "EV Motors & Systems",
        d: "EV motors and power systems convert battery energy into motion. They maximise efficiency and performance in electric transport."
      }, {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "Cobalt",
        d: "Cobalt is essential for high-performance EV and portable electronic devices. Accurate cobalt prices and market data help secure supply and manage risk amid surging demand for cleaner technology."
      } ]
    }, {
      t: "Manganese",
      d: "Manganese enhances performance in EV and storage batteries. Market insights enable smarter sourcing in a rapidly expanding clean energy supply chain.",
      rel: [ {
        t: "Cathode",
        d: "Cathodes define battery energy density, safety, and life. They power high-performance EVs and storage, making them a core focus for innovation and supply."
      }, {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "BESS",
        d: "Battery Energy Stationary Storage stores and deliver renewable power. BESS stabilises grids and supports the clean energy transition."
      } ]
    }, {
      t: "Fluorspar",
      d: "Fluorspar is vital to lithium-ion battery materials. Its unique properties support electrolyte production, powering efficient EVs and energy storage.",
      rel: [ {
        t: "Battery & Gigafactory",
        d: "Battery demand from EVs, BESS and more is driving growth in gigafactories and output. This data informs supply‑demand trends, pricing, and outlooks for Li‑ion and Na‑ion."
      }, {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "BESS",
        d: "Battery Energy Stationary Storage stores and deliver renewable power. BESS stabilises grids and supports the clean energy transition."
      } ]
    }, {
      t: "Phosphate",
      d: "Phosphate is key for LFP batteries in EVs and storage. Secure supply means safer, longer-life batteries for clean energy applications.",
      rel: [ {
        t: "Cathode",
        d: "Cathodes define battery energy density, safety, and life. They power high-performance EVs and storage, making them a core focus for innovation and supply."
      }, {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "BESS",
        d: "Battery Energy Stationary Storage stores and deliver renewable power. BESS stabilises grids and supports the clean energy transition."
      } ]
    }, {
      t: "Uranium",
      d: "Uranium fuels nuclear power, a growing source of secure, low-carbon baseload electricity. Fuel-cycle supply, demand and price data support utilities, producers and investors.",
      rel: [ {
        t: "Copper",
        d: "Copper’s conductivity makes it vital for EV wiring, motors, and batteries. Market data supports smarter procurement in clean tech supply chains."
      }, {
        t: "Rare Earths",
        d: "Rare earths are used in magnets and motors in EVs and renewables. Market data helps navigate supply challenges in the clean energy sector."
      }, {
        t: "Vanadium",
        d: "Titanium dioxide pigment whitens paints, plastics and paper, while titanium alloys bring strength and lightness to aerospace and defence. Data spans feedstock to metal."
      } ]
    }, {
      t: "Zinc",
      d: "Zinc protects steel in construction, autos and renewables through galvanising, and underpins die-casting and brass. Mined and refined supply data supports procurement decisions.",
      rel: [ {
        t: "Copper",
        d: "Copper’s conductivity makes it vital for EV wiring, motors, and batteries. Market data supports smarter procurement in clean tech supply chains."
      }, {
        t: "Germanium",
        d: "Germanium is vital for fibre-optic networks, defence infrared optics and space solar cells. Most supply is a zinc-refining by-product, making independent data essential."
      } ]
    }, {
      t: "Boron",
      d: "Borates underpin fibreglass, heat-resistant glass and fertilisers, while boron is key to NdFeB permanent magnets. Asset-level data maps a concentrated global supply base.",
      rel: [ {
        t: "Rare Earths",
        d: "Rare earths are used in magnets and motors in EVs and renewables. Market data helps navigate supply challenges in the clean energy sector."
      }, {
        t: "Lithium",
        d: "Lithium powers lithium-ion batteries for EVs, energy storage, and electronics. Trusted price data help producers and buyers meet rising demand in the global clean energy transition."
      }, {
        t: "EV Motors & Systems",
        d: "EV motors and power systems convert battery energy into motion. They maximise efficiency and performance in electric transport."
      } ]
    } ]
  }, {
    label: "Minor Metals",
    items: [ {
      t: "Gallium",
      d: "Gallium enables RF chips, LEDs and GaN power electronics for 5G, defence and EVs. Independent data brings transparency to an opaque, highly concentrated market.",
      rel: [ {
        t: "Germanium",
        d: "Germanium is vital for fibre-optic networks, defence infrared optics and space solar cells. Most supply is a zinc-refining by-product, making independent data essential."
      }, {
        t: "EV Charging",
        d: "EV charging networks support mass adoption of electric vehicles. Reliable infrastructure boosts electrification and user convenience."
      }, {
        t: "Rare Earths",
        d: "Rare earths are used in magnets and motors in EVs and renewables. Market data helps navigate supply challenges in the clean energy sector."
      } ]
    }, {
      t: "Silicon Metal",
      d: "Silicon metal is essential to aluminium alloys, silicones, semiconductors and solar polysilicon. Data helps buyers and producers navigate a China-concentrated market.",
      rel: [ {
        t: "Silicon Anode",
        d: "Silicon anode tech boosts energy density and charge speed in lithium-ion batteries. It is key to next-gen EVs and other applications such as drones."
      }, {
        t: "Gallium",
        d: "Gallium enables RF chips, LEDs and GaN power electronics for 5G, defence and EVs. Independent data brings transparency to an opaque, highly concentrated market."
      }, {
        t: "Boron",
        d: "Borates underpin fibreglass, heat-resistant glass and fertilisers, while boron is key to NdFeB permanent magnets. Asset-level data maps a concentrated global supply base."
      } ]
    }, {
      t: "Titanium",
      d: "Titanium dioxide pigment whitens paints, plastics and paper, while titanium alloys bring strength and lightness to aerospace and defence. Data spans feedstock to metal.",
      rel: [ {
        t: "Rare Earths",
        d: "Rare earths are used in magnets and motors in EVs and renewables. Market data helps navigate supply challenges in the clean energy sector."
      }, {
        t: "Vanadium",
        d: "Vanadium strengthens steel for construction and infrastructure, and powers flow batteries for long-duration energy storage. Forecasts capture steel-led demand and emerging battery growth."
      }, {
        t: "Nickel",
        d: "Nickel boosts energy density in lithium-ion batteries for EVs and storage. Market intelligence helps navigate supply shifts in this critical clean energy mineral market."
      } ]
    }, {
      t: "Germanium",
      d: "Germanium is vital for fibre-optic networks, defence infrared optics and space solar cells. Most supply is a zinc-refining by-product, making independent data essential.",
      rel: [ {
        t: "Zinc",
        d: "Zinc protects steel in construction, autos and renewables through galvanising, and underpins die-casting and brass. Mined and refined supply data supports procurement decisions."
      }, {
        t: "Gallium",
        d: "Gallium enables RF chips, LEDs and GaN power electronics for 5G, defence and EVs. Independent data brings transparency to an opaque, highly concentrated market."
      }, {
        t: "Silicon Metal",
        d: "Germanium is vital for fibre-optic networks, defence infrared optics and space solar cells. Most supply is a zinc-refining by-product, making independent data essential."
      } ]
    } ]
  }, {
    label: "Ferroalloys",
    items: [ {
      t: "Vanadium",
      d: "Vanadium strengthens steel for construction and infrastructure, and powers flow batteries for long-duration energy storage. Forecasts capture steel-led demand and emerging battery growth.",
      rel: [ {
        t: "BESS",
        d: "Battery Energy Stationary Storage stores and deliver renewable power. BESS stabilises grids and supports the clean energy transition."
      }, {
        t: "Titanium",
        d: "Titanium dioxide pigment whitens paints, plastics and paper, while titanium alloys bring strength and lightness to aerospace and defence. Data spans feedstock to metal."
      }, {
        t: "Molybdenum",
        d: "Molybdenum adds strength and corrosion resistance to stainless and alloy steels for energy, chemicals and infrastructure. Data covers primary mines and copper by-product supply."
      } ]
    }, {
      t: "Molybdenum",
      d: "Molybdenum adds strength and corrosion resistance to stainless and alloy steels for energy, chemicals and infrastructure. Data covers primary mines and copper by-product supply.",
      rel: [ {
        t: "Copper",
        d: "Copper’s conductivity makes it vital for EV wiring, motors, and batteries. Market data supports smarter procurement in clean tech supply chains."
      }, {
        t: "Nickel",
        d: "Nickel boosts energy density in lithium-ion batteries for EVs and storage. Market intelligence helps navigate supply shifts in this critical clean energy mineral market."
      }, {
        t: "Tungsten",
        d: "Tungsten's hardness and density make it critical for cutting tools, defence and aerospace. Market data tracks a concentrated supply chain shaped by export controls."
      } ]
    }, {
      t: "Tungsten",
      d: "Tungsten's hardness and density make it critical for cutting tools, defence and aerospace. Market data tracks a concentrated supply chain shaped by export controls.",
      rel: [ {
        t: "Cobalt",
        d: "Cobalt is essential for high-performance EV and portable electronic devices. Accurate cobalt prices and market data help secure supply and manage risk amid surging demand for cleaner technology."
      }, {
        t: "Molybdenum",
        d: "Molybdenum adds strength and corrosion resistance to stainless and alloy steels for energy, chemicals and infrastructure. Data covers primary mines and copper by-product supply."
      }, {
        t: "Nickel",
        d: "Nickel boosts energy density in lithium-ion batteries for EVs and storage. Market intelligence helps navigate supply shifts in this critical clean energy mineral market."
      } ]
    } ]
  }, {
    label: "Active Materials",
    items: [ {
      t: "Anode",
      d: "Anodes are central to lithium-ion battery performance and lifespan. Reliable anode materials ensure quality and output in EVs and BESS.",
      rel: [ {
        t: "Battery & Gigafactory",
        d: "Battery demand from EVs, BESS and more is driving growth in gigafactories and output. This data informs supply‑demand trends, pricing, and outlooks for Li‑ion and Na‑ion."
      }, {
        t: "Silicon Anode",
        d: "Silicon anode tech boosts energy density and charge speed in lithium-ion batteries. It is key to next-gen EVs and other applications such as drones."
      }, {
        t: "Natural Graphite",
        d: "Natural graphite enables efficient energy storage in lithium-ion batteries. Its conductivity powers EVs and energy storage. Reliable data strengthens supply chain strategies."
      } ]
    }, {
      t: "Cathode",
      d: "Cathodes define battery energy density, safety, and life. They power high-performance EVs and storage, making them a core focus for innovation and supply.",
      rel: [ {
        t: "Battery & Gigafactory",
        d: "Battery demand from EVs, BESS and more is driving growth in gigafactories and output. This data informs supply‑demand trends, pricing, and outlooks for Li‑ion and Na‑ion."
      }, {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "BESS",
        d: "Battery Energy Stationary Storage stores and deliver renewable power. BESS stabilises grids and supports the clean energy transition."
      } ]
    }, {
      t: "Silicone Anode",
      d: "Silicon anode tech boosts energy density and charge speed in lithium-ion batteries. It is key to next-gen EVs and other applications such as drones.",
      rel: [ {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "Anode",
        d: "Anodes are central to lithium-ion battery performance and lifespan. Reliable anode materials ensure quality and output in EVs and BESS."
      }, {
        t: "Battery & Gigafactory",
        d: "Battery demand from EVs, BESS and more is driving growth in gigafactories and output. This data informs supply‑demand trends, pricing, and outlooks for Li‑ion and Na‑ion."
      } ]
    } ]
  }, {
    label: "Battery Cell",
    items: [ {
      t: "Battery & Gigafactory",
      d: "Battery demand from EVs, BESS and more is driving growth in gigafactories and output. This data informs supply‑demand trends, pricing, and outlooks for Li‑ion and Na‑ion.",
      rel: [ {
        t: "Battery Demand",
        d: "Understanding battery demand is crucial in the lithium-ion industry as it drives production, innovation, supply chain planning and investment across energy storage and electric mobility."
      }, {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "BESS",
        d: "Battery Energy Stationary Storage stores and deliver renewable power. BESS stabilises grids and supports the clean energy transition."
      } ]
    }, {
      t: "Battery Demand",
      d: "Understanding battery demand is crucial in the lithium-ion industry as it drives production, innovation, supply chain planning and investment across energy storage and electric mobility.",
      rel: [ {
        t: "Battery & Gigafactory",
        d: "Battery demand from EVs, BESS and more is driving growth in gigafactories and output. This data informs supply‑demand trends, pricing, and outlooks for Li‑ion and Na‑ion."
      }, {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "BESS",
        d: "Battery Energy Stationary Storage stores and deliver renewable power. BESS stabilises grids and supports the clean energy transition."
      } ]
    } ]
  }, {
    label: "New Technology",
    items: [ {
      t: "New Technology",
      d: "Battery innovation improves energy density, cost, and lifespan. New technologies support EV growth, energy storage, and faster clean energy adoption.",
      rel: [ {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "Cathode",
        d: "Cathodes define battery energy density, safety, and life. They power high-performance EVs and storage, making them a core focus for innovation and supply."
      }, {
        t: "Anode",
        d: "Anodes are central to lithium-ion battery performance and lifespan. Reliable anode materials ensure quality and output in EVs and BESS."
      } ]
    } ]
  }, {
    label: "Demand",
    items: [ {
      t: "EV & Battery",
      d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector.",
      rel: [ {
        t: "Battery & Gigafactory",
        d: "Battery demand from EVs, BESS and more is driving growth in gigafactories and output. This data informs supply‑demand trends, pricing, and outlooks for Li‑ion and Na‑ion."
      }, {
        t: "EV Charging",
        d: "EV charging networks support mass adoption of electric vehicles. Reliable infrastructure boosts electrification and user convenience."
      }, {
        t: "Battery Demand",
        d: "Understanding battery demand is crucial in the lithium-ion industry as it drives production, innovation, supply chain planning and investment across energy storage and electric mobility."
      } ]
    }, {
      t: "EV Motors & Systems",
      d: "EV motors and power systems convert battery energy into motion. They maximise efficiency and performance in electric transport.",
      rel: [ {
        t: "Rare Earths",
        d: "Rare earths are used in magnets and motors in EVs and renewables. Market data helps navigate supply challenges in the clean energy sector."
      }, {
        t: "EV Charging",
        d: "EV charging networks support mass adoption of electric vehicles. Reliable infrastructure boosts electrification and user convenience."
      }, {
        t: "Copper",
        d: "Copper’s conductivity makes it vital for EV wiring, motors, and batteries. Market pricing data supports smarter procurement in clean tech supply chains."
      } ]
    }, {
      t: "BESS",
      d: "Battery Energy Stationary Storage stores and deliver renewable power. BESS stabilises grids and supports the clean energy transition.",
      rel: [ {
        t: "Battery & Gigafactory",
        d: "Battery demand from EVs, BESS and more is driving growth in gigafactories and output. This data informs supply‑demand trends, pricing, and outlooks for Li‑ion and Na‑ion."
      }, {
        t: "Cathode",
        d: "Cathodes define battery energy density, safety, and life. They power high-performance EVs and storage, making them a core focus for innovation and supply."
      }, {
        t: "Anode",
        d: "Anodes are central to lithium-ion battery performance and lifespan. Reliable anode materials ensure quality and output in EVs and BESS."
      } ]
    }, {
      t: "Portables",
      d: "Portable devices from mobiles to power tools use lithium-ion batteries. This sector drives demand beyond EVs and grid storage.",
      rel: [ {
        t: "Battery & Gigafactory",
        d: "Battery demand from EVs, BESS and more is driving growth in gigafactories and output. This data informs supply‑demand trends, pricing, and outlooks for Li‑ion and Na‑ion."
      }, {
        t: "Cathode",
        d: "Cathodes define battery energy density, safety, and life. They power high-performance EVs and storage, making them a core focus for innovation and supply."
      }, {
        t: "Silicon Anode",
        d: "Silicon anode tech boosts energy density and charge speed in lithium-ion batteries. It is key to next-gen EVs and other applications such as drones"
      } ]
    }, {
      t: "Non Road Mobile Machinery",
      d: "Non-road mobile machinery tracks battery demand across mining, agriculture, construction, marine, aviation and rail.",
      rel: [ {
        t: "Battery Demand",
        d: "Understanding battery demand is crucial in the lithium-ion industry as it drives production, innovation, supply chain planning and investment across energy storage and electric mobility."
      }, {
        t: "Battery & Gigafactory",
        d: "Battery demand from EVs, BESS and more is driving growth in gigafactories and output. This data informs supply‑demand trends, pricing, and outlooks for Li‑ion and Na‑ion."
      }, {
        t: "Cathode",
        d: "Cathodes define battery energy density, safety, and life. They power high-performance EVs and storage, making them a core focus for innovation and supply."
      } ]
    }, {
      t: "eMicromobility, 2&3 wheelers",
      d: "E-bikes, scooters, and other micromobility solutions cut congestion and emissions. These vehicles drive demand for compact batteries.",
      rel: [ {
        t: "Battery Demand",
        d: "Understanding battery demand is crucial in the lithium-ion industry as it drives production, innovation, supply chain planning and investment across energy storage and electric mobility."
      }, {
        t: "Battery & Gigafactory",
        d: "Battery demand from EVs, BESS and more is driving growth in gigafactories and output. This data informs supply‑demand trends, pricing, and outlooks for Li‑ion and Na‑ion."
      }, {
        t: "Cathode",
        d: "Cathodes define battery energy density, safety, and life. They power high-performance EVs and storage, making them a core focus for innovation and supply."
      } ]
    } ]
  }, {
    label: "Battery Recycling",
    items: [ {
      t: "Recycling & Black Mass",
      d: "Recycling batteries recovers lithium, cobalt, and nickel, cutting raw material demand and emissions. It supports a sustainable, circular supply chain.",
      rel: [ {
        t: "Lithium",
        d: "Lithium powers lithium-ion batteries for EVs, energy storage, and electronics. Trusted price data help producers and buyers meet rising demand in the global clean energy transition."
      }, {
        t: "Nickel",
        d: "Nickel boosts energy density in lithium-ion batteries for EVs and storage. Market intelligence helps navigate supply shifts in this critical clean energy mineral market."
      }, {
        t: "Cobalt",
        d: "Cobalt is essential for high-performance EV and portable electronic devices. Accurate cobalt prices and market data help secure supply and manage risk amid surging demand for cleaner technology."
      } ]
    } ]
  }, {
    label: "Energy & Grid",
    items: [ {
      t: "EV Charging",
      d: "EV charging networks support mass adoption of electric vehicles. Reliable infrastructure boosts electrification and user convenience.",
      rel: [ {
        t: "EV & Battery",
        d: "EV and battery markets drive electrification and unlock clean energy. Accurate data tracks price trends, supply, and strategy in this fast-evolving sector."
      }, {
        t: "Copper",
        d: "Copper’s conductivity makes it vital for EV wiring, motors, and batteries. Market pricing data supports smarter procurement in clean tech supply chains."
      }, {
        t: "BESS",
        d: "Battery Energy Stationary Storage stores and deliver renewable power. BESS stabilises grids and supports the clean energy transition."
      } ]
    } ]
  } ];
  var frame = root.closest(".mxf") || root;
  var tabsEl = root.querySelector(".mx__tabs");
  var carEl = root.querySelector(".mx__car");
  var stage = root.querySelector(".mx__stage");
  var track = root.querySelector(".mx__track");
  var relEl = root.querySelector(".mx__rel");
  var prev = root.querySelector(".mx__arrow--prev");
  var next = root.querySelector(".mx__arrow--next");
  var live = root.querySelector(".mx__live");
  var svg = root.querySelector(".mx__wires");
  var w1 = svg.querySelector(".mx__w1"), w2 = svg.querySelector(".mx__w2");
  var NS = "http://www.w3.org/2000/svg";
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DUR = 640;
  var mqAcc = window.matchMedia ? window.matchMedia("(max-width:639.98px)") : {
    matches: false
  };
  var tabIdx = 0, cur = 0, M = null, openIdx = 0, trackT = 0;
  var tabEls = [], cards = [];
  var swapT = 0, relT = 0, revT = 0;
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function mod(a, n) {
    return (a % n + n) % n;
  }
  function circ(a, n) {
    a = mod(a, n);
    return a > n / 2 ? a - n : a;
  }
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function norm(s) {
    return s.toLowerCase().replace("silicone", "silicon");
  }
  function flush(e) {
    void e.offsetWidth;
  }
  var INDEX = {};
  TABS.forEach(function(t, ti) {
    t.items.forEach(function(it, ii) {
      if (!INDEX[norm(it.t)]) INDEX[norm(it.t)] = [ ti, ii ];
    });
  });
  function metrics() {
    var W = frame.clientWidth;
    var pad = Math.round(clamp(W * .033, 16, 48));
    var wc = W - 2 * pad, wide = W >= 900;
    var aw = wide ? Math.min(448, Math.round(wc * .311)) : Math.min(448, wc - 88);
    aw = Math.max(aw, 230);
    var s = aw / 448;
    var rgap = Math.round(clamp(wc * .0333, 16, 48));
    var rw = wide ? Math.floor((wc - 2 * rgap) / 3) : Math.min(320, Math.round(wc * .8));
    var m = {
      W: W,
      pad: pad,
      wc: wc,
      wide: wide,
      acc: !wide && mqAcc.matches,
      aw: aw,
      s: s,
      sw: Math.round(aw * .714),
      pw: Math.round(aw * .3125),
      g: Math.round(Math.max(14, 28 * s)),
      tw: wide ? 170 : 150,
      tgap: wide ? 40 : 16,
      fs: aw >= 420 ? 16 : aw >= 340 ? 15 : 14,
      ms: Math.max(10.5, +(11.43 * s).toFixed(2)),
      rgap: rgap,
      rw: rw,
      g1: Math.round(52 * Math.max(.7, s)),
      g2: Math.round(54 * Math.max(.7, s)),
      stageW: wc - 64
    };
    return m;
  }
  function applyVars() {
    var st = frame.style;
    st.setProperty("--pad", M.pad + "px");
    st.setProperty("--aw", M.aw + "px");
    st.setProperty("--sw", M.sw + "px");
    st.setProperty("--pw", M.pw + "px");
    st.setProperty("--fs", M.fs + "px");
    st.setProperty("--ms", M.ms + "px");
    st.setProperty("--tw", M.tw + "px");
    st.setProperty("--tgap", M.tgap + "px");
    st.setProperty("--rw", M.rw + "px");
    st.setProperty("--rgap", M.rgap + "px");
    st.setProperty("--g1", M.g1 + "px");
    st.setProperty("--g2", M.g2 + "px");
    st.setProperty("--ah", M.ah + "px");
    st.setProperty("--rh", M.rh + "px");
    st.setProperty("--fade", Math.round(clamp((M.stageW - M.aw) / 2, 0, 28)) + "px");
    st.setProperty("--sh", M.sh + "px");
    st.setProperty("--ph", M.ph + "px");
    frame.classList.toggle("is-narrow", !M.wide);
    frame.classList.toggle("is-acc", !!M.acc);
  }
  function measure() {
    var box = el("div", "mx__meas");
    box.setAttribute("aria-hidden", "true");
    var seen = {}, maxA = 0, maxR = 0;
    root.appendChild(box);
    var wrapA = el("div", "mx__mw");
    wrapA.style.width = M.aw + "px";
    box.appendChild(wrapA);
    var wrapR = el("div", "mx__mw");
    wrapR.style.width = M.rw + "px";
    box.appendChild(wrapR);
    function add(wrap, key, t, d, rel) {
      if (seen[key]) return;
      seen[key] = 1;
      var f = faceFull(t, d, rel);
      f.classList.add("is-m");
      wrap.appendChild(f);
    }
    TABS.forEach(function(tb) {
      tb.items.forEach(function(it) {
        add(wrapA, "a" + it.t, it.t, it.d, false);
        it.rel.forEach(function(r) {
          add(wrapR, "r" + r.t, r.t, r.d, true);
        });
      });
    });
    Array.prototype.forEach.call(wrapA.children, function(f) {
      maxA = Math.max(maxA, f.offsetHeight + 4);
    });
    Array.prototype.forEach.call(wrapR.children, function(f) {
      maxR = Math.max(maxR, f.offsetHeight + 4);
    });
    root.removeChild(box);
    var minH = Math.round(209 * Math.min(1, M.s));
    M.ah = Math.max(minH, maxA);
    M.rh = Math.max(minH, maxR);
    if (M.wide) {
      M.ah = M.rh = Math.max(M.ah, M.rh);
    }
    M.sh = Math.round(M.ah * .517);
    M.ph = Math.round(M.ah * .311);
  }
  function btns(rel, title) {
    var d = el("div", "mx__btns");
    d.appendChild(el("span", "mx__btn mx__btn--p", "Learn More")).setAttribute("aria-hidden", "true");
    if (rel) {
      var b = el("button", "mx__btn mx__btn--o", "Related Markets");
      b.type = "button";
      b.setAttribute("aria-label", "Related Markets: show " + title);
      b.setAttribute("data-open", title);
      d.appendChild(b);
    }
    return d;
  }
  function faceFull(t, d, rel) {
    var f = el("div", "mx__face mx__face--full");
    f.appendChild(el("h4", "mx__t", t));
    f.appendChild(el("p", "mx__d", d));
    f.appendChild(btns(rel, t));
    return f;
  }
  function faceMini(t, d) {
    var f = el("div", "mx__face mx__face--mini");
    f.setAttribute("aria-hidden", "true");
    f.appendChild(el("h4", "mx__t", t));
    f.appendChild(el("p", "mx__d", d));
    return f;
  }
  function buildTabs() {
    tabsEl.textContent = "";
    tabEls = TABS.map(function(t, i) {
      var b = el("button", "mx__tab", t.label);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.addEventListener("click", function() {
        selectTab(i, false);
      });
      b.addEventListener("keydown", function(e) {
        var k = null, n = TABS.length;
        if (e.key === "ArrowRight") k = mod(tabIdx + 1, n); else if (e.key === "ArrowLeft") k = mod(tabIdx - 1, n); else if (e.key === "Home") k = 0; else if (e.key === "End") k = n - 1;
        if (k === null) return;
        e.preventDefault();
        selectTab(k, true);
      });
      tabsEl.appendChild(b);
      return b;
    });
  }
  function tabVis() {
    return Math.floor((M.wc / 2 + M.tw / 2) / (M.tw + M.tgap));
  }
  function setTab(b, off, instant, delay) {
    b.style.transition = instant ? "none" : "";
    b.style.transitionDelay = instant ? "" : (delay || 0) + "ms";
    b.style.transform = "translateX(" + off * (M.tw + M.tgap) + "px)";
    if (instant) {
      flush(b);
      b.style.transition = "";
    }
  }
  function aria() {
    tabEls.forEach(function(b, i) {
      var on = i === tabIdx;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    });
  }
  function move(e, oldOff, newOff, d, vis, set, ghost) {
    clearTimeout(e._tp);
    var u = oldOff - d;
    if (u === newOff) {
      set(e, newOff, false);
      return;
    }
    var oldV = Math.abs(oldOff) <= vis, newV = Math.abs(newOff) <= vis;
    if (oldV && !newV) {
      set(e, u, false);
      e._tp = setTimeout(function() {
        set(e, newOff, true);
      }, DUR + 160);
    } else if (!oldV && newV) {
      set(e, newOff + d, true);
      set(e, newOff, false);
    } else if (!oldV && !newV) {
      set(e, newOff, true);
    } else {
      if (ghost) ghost(e, u);
      set(e, newOff + d, true);
      set(e, newOff, false);
    }
  }
  function placeTabs(prevIdx, animate) {
    var n = TABS.length, d = prevIdx == null ? 0 : circ(tabIdx - prevIdx, n), vis = tabVis();
    tabEls.forEach(function(b, i) {
      var newOff = circ(i - tabIdx, n), oldOff = prevIdx == null ? newOff : circ(i - prevIdx, n);
      var near = Math.abs(newOff) <= vis;
      b.style.pointerEvents = near ? "" : "none";
      if (!animate || prevIdx == null) {
        setTab(b, newOff, true);
        return;
      }
      move(b, oldOff, newOff, d, vis, function(e, o, inst) {
        setTab(e, o, inst, Math.min(Math.abs(newOff), 3) * 22);
      }, null);
    });
  }
  function geom(off) {
    var a = Math.abs(off), s = off < 0 ? -1 : 1;
    if (a === 0) return {
      x: 0,
      w: M.aw,
      h: M.ah,
      r: "active",
      o: 1
    };
    var x = M.aw / 2 + M.g;
    if (a === 1) return {
      x: s * (x + M.sw / 2),
      w: M.sw,
      h: M.sh,
      r: "side",
      o: 1
    };
    x += M.sw + M.g;
    if (a === 2) return {
      x: s * (x + M.pw / 2),
      w: M.pw,
      h: M.ph,
      r: "peek",
      o: 1
    };
    x += M.pw + M.g + (a - 3) * (M.pw + M.g);
    return {
      x: s * (x + M.pw / 2),
      w: M.pw,
      h: M.ph,
      r: "far",
      o: 0
    };
  }
  var ROLES = [ "is-active", "is-side", "is-peek", "is-far" ];
  function setCard(c, off, instant, delay) {
    var g = geom(off);
    if (instant) {
      c.style.transition = "none";
    } else {
      c.style.transition = "";
      c.style.transitionDelay = (delay || 0) + "ms," + (delay || 0) + "ms," + (delay || 0) + "ms,0ms,0ms,0ms,0ms,0ms";
    }
    c.style.width = g.w + "px";
    c.style.height = g.h + "px";
    c.style.transform = "translate(" + (M.stageW / 2 + g.x) + "px,-50%) translateX(-50%)";
    c.style.opacity = g.o;
    var role = "is-" + g.r;
    ROLES.forEach(function(r) {
      c.classList.toggle(r, r === role);
    });
    c.setAttribute("aria-hidden", off === 0 ? "false" : "true");
    c._off = off;
    if (instant) {
      flush(c);
      c.style.transition = "";
    }
  }
  function ghostOf(c, u) {
    var gh = c.cloneNode(true);
    gh.classList.add("is-ghost");
    gh.setAttribute("aria-hidden", "true");
    track.appendChild(gh);
    flush(gh);
    setCard(gh, u, false, 0);
    gh.style.opacity = "0";
    setTimeout(function() {
      if (gh.parentNode) gh.parentNode.removeChild(gh);
    }, DUR + 200);
  }
  function buildCards() {
    track.textContent = "";
    var items = TABS[tabIdx].items;
    cards = items.map(function(m, i) {
      var c = el("div", "mx__c");
      c.appendChild(faceFull(m.t, m.d, false));
      c.appendChild(faceMini(m.t, m.d));
      c.querySelector(".mx__btns").setAttribute("aria-hidden", "true");
      track.appendChild(c);
      return c;
    });
    root.classList.toggle("mx--single", items.length === 1);
  }
  function placeCards(prevCur, animate) {
    var n = cards.length, d = prevCur == null ? 0 : circ(cur - prevCur, n);
    cards.forEach(function(c, i) {
      var newOff = circ(i - cur, n), oldOff = prevCur == null ? newOff : circ(i - prevCur, n);
      if (!animate || prevCur == null) {
        setCard(c, newOff, true);
        return;
      }
      move(c, oldOff, newOff, d, 2, function(e, o, inst) {
        setCard(e, o, inst, Math.min(Math.abs(newOff), 3) * 26);
      }, ghostOf);
    });
  }
  function chevron() {
    var sv = document.createElementNS(NS, "svg"), pa = document.createElementNS(NS, "path");
    sv.setAttribute("viewBox", "0 0 24 24");
    sv.setAttribute("class", "mx__chev");
    sv.setAttribute("aria-hidden", "true");
    sv.setAttribute("focusable", "false");
    pa.setAttribute("d", "M6 9l6 6 6-6");
    pa.setAttribute("fill", "none");
    pa.setAttribute("stroke", "currentColor");
    pa.setAttribute("stroke-width", "2.4");
    pa.setAttribute("stroke-linecap", "round");
    pa.setAttribute("stroke-linejoin", "round");
    sv.appendChild(pa);
    return sv;
  }
  function accItem(li, r, i) {
    var on = i === openIdx, id = "mx-acc-" + i;
    li.classList.add("mx__rc--acc");
    if (on) li.classList.add("is-open");
    var h = el("h4", "mx__t mx__h"), b = el("button", "mx__ah");
    b.type = "button";
    b.id = id + "-h";
    b.setAttribute("aria-controls", id + "-p");
    b.setAttribute("aria-expanded", on ? "true" : "false");
    b.appendChild(chevron());
    b.appendChild(el("span", "mx__ahl", r.t));
    h.appendChild(b);
    li.appendChild(h);
    var ap = el("div", "mx__ap"), api = el("div", "mx__api"), apc = el("div", "mx__apc");
    ap.id = id + "-p";
    ap.setAttribute("role", "region");
    ap.setAttribute("aria-labelledby", id + "-h");
    apc.appendChild(el("p", "mx__d", r.d));
    apc.appendChild(btns(true, r.t));
    api.appendChild(apc);
    ap.appendChild(api);
    li.appendChild(ap);
  }
  function buildRel() {
    var m = TABS[tabIdx].items[cur];
    relEl.textContent = "";
    openIdx = 0;
    m.rel.forEach(function(r, i) {
      var li = el("li", "mx__rc");
      if (M.acc) {
        accItem(li, r, i);
        relEl.appendChild(li);
        return;
      }
      var f = faceFull(r.t, r.d, true);
      f.classList.add("is-rel");
      while (f.firstChild) li.appendChild(f.firstChild);
      relEl.appendChild(li);
    });
    relEl.style.setProperty("--n", m.rel.length);
  }
  function toggleAcc(li) {
    var lis = relEl.children, willOpen = !li.classList.contains("is-open");
    for (var i = 0; i < lis.length; i++) {
      var on = willOpen && lis[i] === li;
      lis[i].classList.toggle("is-open", on);
      var b = lis[i].querySelector(".mx__ah");
      if (b) b.setAttribute("aria-expanded", on ? "true" : "false");
      if (on) openIdx = i;
    }
    if (!willOpen) openIdx = -1;
    trackWires(still ? 0 : 460);
  }
  function trackWires(ms) {
    cancelAnimationFrame(trackT);
    if (!ms) {
      wires();
      return;
    }
    var t0 = 0;
    (function f(t) {
      if (!t0) t0 = t;
      wires();
      if (t - t0 < ms) trackT = requestAnimationFrame(f);
    })(0);
  }
  function showRel(animate) {
    var lis = relEl.children;
    for (var i = 0; i < lis.length; i++) {
      var li = lis[i];
      li.style.transitionDelay = animate ? i * 80 + "ms" : "0ms";
      if (!animate) li.style.transition = "none";
      li.classList.add("is-in");
      if (!animate) {
        flush(li);
        li.style.transition = "";
      }
    }
  }
  function hideRel() {
    relEl.classList.add("is-out");
    w2.classList.remove("is-in");
    var lis = relEl.children;
    for (var i = 0; i < lis.length; i++) {
      lis[i].style.transitionDelay = "0ms";
      lis[i].classList.remove("is-in");
    }
  }
  function line(g, x1, y1, x2, y2, cls) {
    var l = document.createElementNS(NS, "line");
    l.setAttribute("x1", x1);
    l.setAttribute("y1", y1);
    l.setAttribute("x2", x2);
    l.setAttribute("y2", y2);
    l.setAttribute("class", cls);
    g.appendChild(l);
  }
  function wiresAcc() {
    svg.style.display = "";
    var cx = M.wc / 2, tabsB = 32, carT = tabsB + M.g1, carB = carT + M.ah, rx = -8, ix = relEl.offsetLeft, ys = [];
    Array.prototype.forEach.call(relEl.children, function(li) {
      var h = li.querySelector(".mx__ah");
      if (h) ys.push(relEl.offsetTop + li.offsetTop + 2 + h.offsetHeight / 2);
    });
    svg.setAttribute("width", M.wc);
    svg.setAttribute("height", relEl.offsetTop + relEl.offsetHeight);
    var barY = Math.round(carB + M.g2 / 2);
    line(w1, cx, tabsB + 14, cx, carT - 12, "mx__dot");
    line(w2, cx, carB + 12, cx, barY, "mx__dot");
    if (!ys.length) return;
    line(w2, rx, barY, cx, barY, "mx__dash");
    line(w2, rx, barY, rx, ys[ys.length - 1], "mx__dash");
    ys.forEach(function(y) {
      line(w2, rx, y, ix - 4, y, "mx__dot");
    });
  }
  function wires() {
    w1.textContent = "";
    w2.textContent = "";
    if (M.acc) {
      wiresAcc();
      return;
    }
    if (!M.wide) {
      svg.style.display = "none";
      return;
    }
    svg.style.display = "";
    var cx = M.wc / 2, tabsB = 32, carT = tabsB + M.g1, carB = carT + M.ah, relT0 = carB + M.g2;
    svg.setAttribute("width", M.wc);
    svg.setAttribute("height", relT0 + M.rh);
    line(w1, cx, tabsB + 14, cx, carT - 12, "mx__dot");
    var n = TABS[tabIdx].items[cur].rel.length, total = n * M.rw + (n - 1) * M.rgap;
    var x0 = (M.wc - total) / 2, centers = [], i;
    for (i = 0; i < n; i++) centers.push(x0 + i * (M.rw + M.rgap) + M.rw / 2);
    var barY = Math.round(relT0 - M.g2 / 2);
    var mid = n === 3 ? 1 : -1;
    line(w2, cx, carB + 12, cx, mid === 1 ? relT0 - 12 : barY, "mx__dot");
    if (n > 1) {
      line(w2, centers[0], barY, centers[n - 1], barY, "mx__dash");
      for (i = 0; i < n; i++) if (i !== mid) line(w2, centers[i], barY, centers[i], relT0 - 12, "mx__dot");
    } else {
      line(w2, centers[0], barY, centers[0], relT0 - 12, "mx__dot");
    }
  }
  function revealRel(animate) {
    buildRel();
    wires();
    relEl.classList.remove("is-out");
    if (animate) flush(relEl);
    showRel(animate);
    if (animate) {
      flush(w2);
    }
    w2.classList.add("is-in");
  }
  function announceItem() {
    var t = TABS[tabIdx];
    live.textContent = t.items[cur].t + ", " + (cur + 1) + " of " + t.items.length;
  }
  function go(i) {
    var n = cards.length;
    if (n < 2) return;
    var p = cur;
    cur = mod(i, n);
    if (cur === p) return;
    announceItem();
    clearTimeout(relT);
    if (still) {
      placeCards(null, false);
      hideRel();
      revealRel(false);
      return;
    }
    placeCards(p, true);
    hideRel();
    relT = setTimeout(function() {
      revealRel(true);
    }, 300);
  }
  function revealCards() {
    var n = cards.length;
    cards.forEach(function(c, i) {
      var off = c._off, a = Math.abs(off), delay = Math.min(a, 3) * 80;
      var o = geom(off).o;
      c.style.transition = "opacity .45s ease " + delay + "ms, background-color .6s ease " + delay + "ms, border-color .6s ease " + delay + "ms";
      c.classList.remove("is-pre");
      c.style.opacity = o;
    });
    clearTimeout(revT);
    revT = setTimeout(function() {
      cards.forEach(function(c) {
        c.style.transition = "";
        c.style.transitionDelay = "";
      });
    }, 1100);
  }
  function swapSeries() {
    buildCards();
    placeCards(null, false);
    cards.forEach(function(c) {
      c.style.transition = "none";
      c.style.opacity = 0;
      c.classList.add("is-pre");
    });
    flush(track);
    track.classList.remove("is-out");
    requestAnimationFrame(function() {
      requestAnimationFrame(revealCards);
    });
  }
  function selectTab(t, focus, itemIdx) {
    if (t === tabIdx) {
      if (itemIdx != null && itemIdx !== cur) go(itemIdx);
      if (focus) tabEls[t].focus({
        preventScroll: true
      });
      return;
    }
    var p = tabIdx;
    tabIdx = t;
    cur = itemIdx || 0;
    aria();
    live.textContent = TABS[t].label + ", " + TABS[t].items.length + (TABS[t].items.length === 1 ? " market" : " markets");
    clearTimeout(swapT);
    clearTimeout(relT);
    clearTimeout(revT);
    if (focus) tabEls[t].focus({
      preventScroll: true
    });
    if (still) {
      placeTabs(null, false);
      buildCards();
      placeCards(null, false);
      hideRel();
      revealRel(false);
      return;
    }
    placeTabs(p, true);
    hideRel();
    track.classList.add("is-out");
    swapT = setTimeout(swapSeries, 170);
    relT = setTimeout(function() {
      revealRel(true);
    }, 170 + 330);
  }
  function openMarket(title) {
    var hit = INDEX[norm(title)];
    if (!hit) return;
    selectTab(hit[0], false, hit[1]);
    carEl.focus({
      preventScroll: true
    });
  }
  relEl.addEventListener("click", function(e) {
    var h = e.target.closest && e.target.closest(".mx__ah");
    if (h) {
      toggleAcc(h.closest(".mx__rc"));
      return;
    }
    var b = e.target.closest && e.target.closest("[data-open]");
    if (b) openMarket(b.getAttribute("data-open"));
  });
  prev.addEventListener("click", function() {
    go(cur - 1);
  });
  next.addEventListener("click", function() {
    go(cur + 1);
  });
  var swiped = false;
  track.addEventListener("click", function(e) {
    if (swiped) {
      swiped = false;
      return;
    }
    var c = e.target.closest && e.target.closest(".mx__c");
    if (!c || c.classList.contains("is-active")) return;
    var i = cards.indexOf(c);
    if (i > -1) go(i);
  });
  carEl.addEventListener("keydown", function(e) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(cur - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(cur + 1);
    }
  });
  var sx = null, sy = null;
  stage.addEventListener("pointerdown", function(e) {
    sx = e.clientX;
    sy = e.clientY;
  });
  stage.addEventListener("pointerup", function(e) {
    if (sx == null) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      swiped = true;
      go(cur + (dx < 0 ? 1 : -1));
      setTimeout(function() {
        swiped = false;
      }, 60);
    }
  });
  stage.addEventListener("pointercancel", function() {
    sx = null;
  });
  var lastW = 0;
  function layout() {
    var W = frame.clientWidth;
    if (!W) return;
    var wasAcc = frame.classList.contains("is-acc");
    M = metrics();
    measure();
    applyVars();
    lastW = W;
    placeTabs(null, false);
    if (cards.length) placeCards(null, false);
    if (relEl.children.length) {
      if (wasAcc !== !!M.acc) {
        buildRel();
        showRel(false);
      }
      wires();
    }
  }
  var raf = 0;
  function onResize() {
    if (frame.clientWidth === lastW) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(layout);
  }
  if (mqAcc.addEventListener) mqAcc.addEventListener("change", function() {
    lastW = 0;
    layout();
  });
  if (window.ResizeObserver) new ResizeObserver(onResize).observe(frame); else window.addEventListener("resize", onResize);
  buildTabs();
  aria();
  M = metrics();
  measure();
  applyVars();
  buildCards();
  placeTabs(null, false);
  placeCards(null, false);
  buildRel();
  wires();
  relEl.classList.remove("is-out");
  showRel(false);
  w2.classList.add("is-in");
  lastW = frame.clientWidth;
  root.classList.add("is-ready");
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function() {
    lastW = 0;
    layout();
  });
})();