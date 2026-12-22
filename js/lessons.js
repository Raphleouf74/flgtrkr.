const HINTS = [
  [["general"], "ADS-B broadcasts help receivers estimate where an aircraft is.", "ADS-B Out broadcasts GNSS-derived position, velocity, and identification."],
  [["general"], "The aircraft icon points in its reported direction of travel.", "The displayed track is ground track, not necessarily heading."],
  [["general"], "A plane's callsign is its radio identity, not always its registration.", "Flight identification and registration are separate Mode S fields."],
  [["general"], "A transponder helps controllers identify and track an aircraft.", "Mode S transponders reply to interrogations with aircraft-specific data."],
  [["general"], "The map shows reported positions, not a camera view of the plane.", "Position reports are time-stamped data; network latency can make them stale."],
  [["general"], "Aircraft registrations work like identifying marks for individual airframes.", "A registration identifies the airframe under its national civil registry."],
  [["general"], "A route shown for a callsign can differ from today's actual flight.", "Route databases associate callsigns with usual routes, not live clearances."],
  [["general"], "A flight number can be reused on different days and aircraft.", "Airline flight numbers identify scheduled services, not unique airframes."],
  [["general"], "Air traffic controllers coordinate aircraft using radio and surveillance.", "ATC combines surveillance, flight plans, and clearances to manage traffic."],
  [["general"], "Aircraft may disappear from this map when receiver coverage is limited.", "ADS-B reception depends on line of sight, receiver coverage, and aircraft equipment."],

  [["emergency"], "Squawk 7700 is the general emergency code; it does not explain the problem.", "7700 indicates an emergency condition, but the code alone gives no diagnosis."],
  [["emergency"], "An emergency code asks controllers for help; it is not a public explanation.", "7700 alerts ATC to an emergency; the crew communicates details separately."],
  [["emergency"], "Controllers can give an emergency aircraft priority when needed.", "ATC may provide priority handling and coordinate support after a 7700 squawk."],
  [["emergency"], "A 7700 alert can be precautionary; the code alone doesn't reveal severity.", "The transponder code signals urgency, not the nature or severity of the event."],
  [["emergency"], "A squawk is only one part of how a crew communicates with controllers.", "Emergency coordination also uses voice, company procedures, and ATC instructions."],
  [["radio"], "Squawk 7600 means the crew has a radio communication problem.", "7600 is the transponder code for loss of two-way radio communications."],
  [["radio"], "A radio failure doesn't necessarily mean the aircraft has lost navigation.", "7600 reports communication failure; navigation systems may still work normally."],
  [["radio"], "Controllers have procedures for aircraft that cannot answer by radio.", "Lost-communications procedures define expected routes, altitudes, and actions."],
  [["security"], "Squawk 7500 is the internationally recognized unlawful-interference code.", "7500 indicates unlawful interference; ATC follows established response procedures."],
  [["security"], "A transponder code is a signal to controllers, not a detailed status report.", "7500 communicates a security emergency without describing circumstances on this map."],

  [["ground"], "On the ground, pilots steer with the nose wheel or differential braking.", "Most airliners use nose-wheel steering for taxi; some aircraft also use differential braking."],
  [["ground"], "Taxiways connect gates and runways; they are not the same as runways.", "Taxiway centerlines and runway markings guide ground movement on the airport surface."],
  [["ground"], "Aircraft usually taxi under their own power, but may be pushed back first.", "Pushback tractors move aircraft away from gates before engine-powered taxi."],
  [["ground"], "A parked aircraft can still appear on tracking maps if its transponder is on.", "Surface surveillance can include ADS-B position reports from stationary aircraft."],
  [["ground"], "At busy airports, ground controllers sequence aircraft before takeoff.", "Ground control manages taxi clearances; tower control handles runway operations."],
  [["ground"], "Before takeoff, crews complete checks and wait for a runway clearance.", "Line-up and takeoff are separate clearances; an aircraft must not assume one from the other."],
  [["ground"], "A runway is used for takeoff and landing; taxiways connect it to the airport.", "Runway numbers are based on magnetic direction rounded to the nearest ten degrees."],
  [["ground"], "Aircraft may pause on a taxiway while waiting for traffic or instructions.", "Ground holds can result from runway crossings, congestion, or clearance sequencing."],
  [["ground"], "Some aircraft are towed between stands instead of taxiing under their own power.", "Tow operations are common for maintenance moves and some tight airport stands."],
  [["ground"], "A plane showing on the ground may be taxiing, parked, or waiting.", "Surface position alone does not distinguish taxi, gate hold, or runway queue."],

  [["climb"], "During climb, engines produce extra thrust to gain altitude.", "Climb rate reflects vertical speed; thrust, mass, and atmospheric conditions affect it."],
  [["climb"], "As an aircraft climbs, thinner air changes how its engines and wings perform.", "Climb schedules balance engine limits, drag, speed, and air traffic constraints."],
  [["climb"], "A climb can level off briefly while the crew follows clearances.", "ATC may assign intermediate altitudes, so climbs are not always continuous."],
  [["climb"], "Fuel burns during flight, gradually reducing the aircraft's weight.", "Reducing mass can improve climb performance, though conditions and configuration also matter."],
  [["climb"], "The aircraft may climb in steps when air traffic requires separation.", "Step climbs are common on long flights as mass decreases and traffic permits."],
  [["descent"], "A descent often begins well before the destination airport.", "Airliners plan descent using distance, energy state, winds, and arrival constraints."],
  [["descent"], "Crews slow down and configure the aircraft as it approaches an airport.", "Approach configuration uses speed control, flaps, and landing gear as required."],
  [["descent"], "A descent can be gradual to save fuel and manage arrival traffic.", "Idle-thrust descent can reduce fuel use, subject to ATC and energy constraints."],
  [["descent"], "Clouds and terrain can affect the route and altitude chosen for descent.", "Arrival procedures account for terrain, airspace, weather, and traffic flows."],
  [["descent"], "A descending aircraft is not necessarily close to landing yet.", "Vertical rate alone cannot determine distance to touchdown or approach phase."],
  [["high"], "At cruise altitude, thin air reduces drag on many airliners.", "Jet cruise levels optimize true airspeed, engine efficiency, mass, and wind."],
  [["high"], "At high altitude, pilots monitor speed limits as well as altitude.", "The high-altitude speed envelope is bounded by Mach buffet and low-speed buffet margins."],
  [["high"], "Jet aircraft often use Mach number at high altitude to manage speed.", "Mach number is true airspeed divided by local speed of sound."],
  [["high"], "The air is colder and thinner high above the ground.", "The standard atmosphere models temperature and pressure changes with altitude."],
  [["high"], "Cruise altitude can change with aircraft weight, weather, and traffic.", "Optimum altitude varies with mass, temperature, winds, and flight-plan constraints."],
  [["low"], "Lower altitudes can mean more turbulence, but weather decides.", "Low-level ride quality depends on terrain, convection, wind shear, and boundary-layer flow."],
  [["low"], "Aircraft may fly lower near airports because of arrival or departure routes.", "Terminal procedures constrain altitude and track to fit terrain and controlled airspace."],
  [["low"], "A low altitude reading alone does not tell you whether a plane is landing.", "Altitude and vertical speed need route context to infer a phase of flight."],
  [["low"], "Pilots use published procedures to manage terrain and airport approaches.", "Instrument procedures define protected paths, fixes, and altitude constraints."],
  [["low"], "The same aircraft can fly at very different altitudes on different routes.", "Cruise level depends on stage length, aircraft performance, weather, and ATC."],

  [["airbus"], "Airbus aircraft include narrow-body and wide-body families.", "Airbus families include the A220, A320, A330, A350, and A380 series."],
  [["airbus"], "The A320 family is a common single-aisle airliner.", "A318, A319, A320, and A321 variants share the A320 family design lineage."],
  [["airbus"], "The A321 is a longer member of the A320 family.", "A321 variants extend the A320 fuselage and are used on longer narrow-body routes."],
  [["airbus"], "The A350 is a modern wide-body built for long-distance flying.", "The A350 uses a composite-rich airframe and two high-bypass turbofan engines."],
  [["airbus"], "The A380 is a double-deck, four-engine passenger aircraft.", "The A380's full-length upper deck and four engines distinguish it from twinjets."],
  [["boeing"], "Boeing makes both single-aisle and wide-body airliners.", "Boeing's commercial families include the 737, 747, 767, 777, and 787."],
  [["boeing"], "The 737 family is a widely used single-aisle jet series.", "The 737 family spans multiple generations with different engines and systems."],
  [["boeing"], "The 787 is a twin-engine wide-body designed for long routes.", "The 787 uses a composite fuselage structure and modern high-bypass engines."],
  [["boeing"], "The 777 is a large twin-engine wide-body airliner.", "The 777 was designed around high-capacity, long-range twin-engine operations."],
  [["boeing"], "The 747 is recognizable by its distinctive upper-deck hump.", "The 747's partial upper deck and four-engine layout made its profile distinctive."],

  [["regional"], "Regional jets connect smaller cities with larger airline networks.", "Regional aircraft support hub-and-spoke schedules and thinner-demand routes."],
  [["regional"], "Embraer builds several popular regional and single-aisle jet families.", "Embraer's E-Jet and E-Jet E2 families serve regional and short-to-medium markets."],
  [["regional"], "A smaller passenger aircraft can still fly a substantial distance.", "Range depends on payload, fuel, reserves, weather, and the aircraft variant."],
  [["regional"], "Regional aircraft often use smaller airports than wide-body jets.", "Airport suitability depends on runway length, pavement strength, and operating limits."],
  [["regional"], "Some regional aircraft are operated for a major airline by a partner.", "A flight's marketing carrier and the operating carrier can be different companies."],
  [["turboprop"], "Propeller aircraft can be efficient on shorter routes.", "Turboprops can be fuel-efficient at lower speeds and shorter stage lengths."],
  [["turboprop"], "A turboprop uses a gas turbine to turn a propeller.", "A reduction gearbox lets a turbine drive a propeller efficiently at lower RPM."],
  [["turboprop"], "ATR aircraft are twin-engine turboprops used on regional routes.", "ATR 42 and ATR 72 variants are common regional turboprop designs."],
  [["turboprop"], "The Dash 8 family is another familiar regional turboprop.", "De Havilland Canada's Dash 8 family includes the Q400 high-speed turboprop."],
  [["turboprop"], "Propeller tips can approach the speed of sound at high RPM.", "Propeller efficiency is affected by blade-tip Mach number and local airflow."],
  [["light"], "Small piston aircraft often cruise much lower than airliners.", "Single-engine piston aircraft typically operate below airline flight levels."],
  [["light"], "A Cessna or Piper may be a training, touring, or utility aircraft.", "Manufacturer alone does not establish an airframe's mission or current use."],
  [["light"], "Light aircraft can use shorter runways than many large jets.", "Runway requirements vary with mass, density altitude, wind, and aircraft configuration."],
  [["light"], "Small aircraft may fly visually when weather and rules allow.", "VFR flight relies primarily on outside visual references and applicable weather minima."],
  [["light"], "A light aircraft's slower speed makes wind especially noticeable.", "Wind has a larger proportional effect on groundspeed at lower true airspeeds."],
  [["rotor"], "Helicopters can hover and move sideways, unlike fixed-wing aircraft.", "A helicopter's main rotor provides both lift and control forces."],
  [["rotor"], "Helicopter rotor blades change pitch to control lift and direction.", "Collective pitch changes all blades together; cyclic pitch varies with rotor azimuth."],
  [["rotor"], "Some helicopters use a tail rotor to counter main-rotor torque.", "Anti-torque systems include tail rotors, fenestrons, and NOTAR designs."],
  [["rotor"], "A helicopter can land in places that are unsuitable for fixed wings.", "Vertical takeoff and landing require suitable surface, obstacle clearance, and performance."],
  [["rotor"], "Helicopters are used for transport, rescue, patrol, and many other jobs.", "Rotorcraft roles include EMS, utility, offshore transport, law enforcement, and training."],

  [["jet"], "Jet engines push hot exhaust backward to move the aircraft forward.", "A turbofan produces thrust from both the core flow and bypass stream."],
  [["jet"], "Most airliners use turbofan engines rather than turbojets.", "High-bypass turbofans improve propulsive efficiency at subsonic transport speeds."],
  [["jet"], "An airliner's two engines can provide enough thrust for continued flight after one fails.", "Transport aircraft are certified against defined engine-out performance requirements."],
  [["jet"], "Engine noise changes with thrust, distance, and surrounding conditions.", "Perceived noise depends on power setting, propagation, spectrum, and observer geometry."],
  [["jet"], "Engine choice can vary between versions of the same aircraft model.", "Airframe families may be offered with engine options from different manufacturers."],
  [["operator"], "The listed company is {company}; ownership and operation can differ.", "The data lists {company}; operator, registered owner, and marketing carrier may differ."],
  [["operator"], "{company} may be linked to an aircraft without operating every flight.", "A registered owner such as {company} may be a lessor, not the current operator."],
  [["operator"], "A flight linked to {company} could be operated by a partner company.", "A service linked to {company} can be marketed by one carrier and operated by another."],
  [["operator"], "Paint linked to {company} can differ after a lease or transfer.", "Branding associated with {company} can lag behind operator records during repainting or fleet transfers."],
  [["operator"], "The {company} listing doesn't tell whether this flight carries people or cargo.", "Company metadata for {company} cannot identify passenger, cargo, charter, or repositioning mission."],
  [["route"], "This route is a usual callsign pairing, not a live flight plan.", "The route source describes a typical pairing; it is not a filed or cleared route."],
  [["route"], "Air traffic control may route a flight differently from the direct path.", "Clearances can include airways, fixes, vectors, and reroutes around weather or traffic."],
  [["route"], "Airlines schedule extra time because winds and traffic affect journey length.", "Block time includes taxi and operational buffers, not only airborne time."],
  [["route"], "A great-circle path is the shortest route over the Earth's surface.", "Long-haul flight planning accounts for great-circle geometry, winds, and restricted airspace."],
  [["route"], "A plane may fly a curved path to use helpful winds.", "Jet streams can make a longer ground track faster or more fuel-efficient."],
  [["photo"], "The photo can show its paint scheme, but the data doesn't name special liveries.", "The feed provides a photo URL, not a livery label or repaint classification."],
  [["photo"], "Airlines sometimes paint aircraft in special or anniversary schemes.", "Special liveries are visual designs and are not encoded in standard ADS-B reports."],
  [["photo"], "A photo may show an older paint scheme than the aircraft wears today.", "Photo timestamps and repaint history may not match the live aircraft configuration."],
  [["photo"], "The aircraft's registration is a better identifier than its paint scheme.", "Liveries are mutable; registration and Mode S address are more stable identifiers."],
  [["photo"], "The same airline can use several paint designs across its fleet.", "Fleet liveries can differ by delivery date, merger history, campaign, or special scheme."],
  [["photo"], "A special paint job doesn't change how the aircraft flies.", "Exterior markings do not change certified aerodynamic or performance characteristics."],
  [["photo"], "Some aircraft keep an older airline design after a company merger.", "Legacy liveries may persist during fleet transitions and repaint schedules."],
  [["photo"], "Cargo planes may carry the operator's colors or a customer's branding.", "Freighter paint can identify an operator, lessor, or logistics customer."],
  [["photo"], "A white aircraft may be between operators or awaiting a new paint scheme.", "Storage, maintenance, leasing, and repainting can all result in mostly-white finishes."],
  [["photo"], "Photos help spot details that tracking data cannot describe.", "Visual features such as winglets and special markings are absent from ADS-B metadata."],

  [["general"], "Wings create lift by changing airflow and pressure around their surfaces.", "Lift results from pressure distribution and momentum change in the surrounding airflow."],
  [["general"], "Flaps help a plane produce more lift at lower speeds.", "Flaps increase wing camber and often area, raising lift and drag."],
  [["general"], "Pilots extend landing gear before landing, adding significant drag.", "Landing gear extension increases parasite drag and affects approach performance."],
  [["general"], "A headwind can reduce groundspeed without changing airspeed.", "Groundspeed is the vector sum of airspeed and wind velocity."],
  [["general"], "Tailwinds can shorten a trip over the ground, but affect takeoff planning.", "Wind components influence groundspeed, runway performance, and fuel planning."],
  [["general"], "Turbulence is uncomfortable, but does not usually threaten a sound airliner.", "Aircraft are designed for defined loads; crews avoid severe turbulence where possible."],
  [["general"], "Thunderstorms can bring strong updrafts, downdrafts, and hail.", "Convection can produce turbulence, icing, lightning, hail, and wind shear."],
  [["general"], "Ice can change a wing's shape, so aircraft use anti-ice systems.", "Engine and airframe anti-ice systems prevent or shed ice in specified conditions."],
  [["general"], "Clouds can hide a plane from view while tracking continues.", "ADS-B reception is radio-based and does not require visual line of sight to the aircraft."],
  [["general"], "The weather along a route can differ greatly from conditions on the ground.", "En-route weather includes upper-level winds, temperature, icing, and convective hazards."],

  [["general"], "Pilots use checklists to make important procedures repeatable.", "Checklists support procedural discipline and reduce reliance on working memory."],
  [["general"], "Airliners have backup systems for many important functions.", "Transport aircraft use redundant systems, with architecture varying by function and type."],
  [["general"], "Cabin pressure keeps the air comfortable at high altitude.", "Pressurization maintains cabin altitude within certified limits as outside pressure falls."],
  [["general"], "Oxygen masks are available if cabin pressure drops unexpectedly.", "Passenger oxygen systems provide emergency oxygen after cabin altitude exceeds thresholds."],
  [["general"], "A flight recorder stores data that can help investigators understand an event.", "Flight data recorders and cockpit voice recorders preserve different evidence."],
  [["general"], "Airliners carry navigation systems that work beyond ground radar coverage.", "GNSS and inertial reference systems support navigation where surveillance coverage is sparse."],
  [["general"], "A plane's heading can differ from its track because of wind.", "Wind correction angle aligns heading with the desired ground track."],
  [["general"], "Aircraft lights help other pilots see their position and direction.", "Navigation lights conventionally show red on the left and green on the right wing."],
  [["general"], "Aviation uses standard phraseology to reduce misunderstandings.", "ICAO phraseology standardizes clearances, readbacks, and routine radio calls."],
  [["general"], "Pilots train for unusual situations in simulators as well as aircraft.", "Full-flight simulators reproduce aircraft handling and system failures for recurrent training."]
];

function lesson(p, geek, aircraft, route) {
  const tags = ["general"];
  const verticalRate = Number(p.baro_rate);
  const altitude = Number(p.alt_baro);
  if (p.squawk === "7700") tags.push("emergency");
  if (p.squawk === "7600") tags.push("radio");
  if (p.squawk === "7500") tags.push("security");
  if (p.alt_baro === "ground") tags.push("ground");
  else {
    if (verticalRate > 500) tags.push("climb");
    if (verticalRate < -500) tags.push("descent");
    if (altitude > 28000) tags.push("high");
    if (altitude < 10000) tags.push("low");
  }

  const type = `${p.t || ""} ${p.desc || ""} ${aircraft?.manufacturer || ""} ${aircraft?.type || ""}`.toLowerCase();
  const rotorcraft = /helicopter|rotor|sikorsky|bell helicopter|airbus helicopters/.test(type);
  if (!rotorcraft && /airbus|\ba(220|318|319|320|321|330|340|350|380)\b/.test(type)) tags.push("airbus");
  if (!rotorcraft && /boeing|\b7(17|27|37|47|57|67|77|87)\b/.test(type)) tags.push("boeing");
  if (/embraer|e-?jet|\bcrj\b|canadair|regional jet/.test(type)) tags.push("regional");
  if (/\batr\b|dash ?8|\bdhc\b|turboprop/.test(type)) tags.push("turboprop");
  if (/cessna|piper|beech|cirrus|diamond|light aircraft/.test(type) && !/citation/.test(type)) tags.push("light");
  if (rotorcraft) tags.push("rotor");
  if (!rotorcraft && /\bjet\b|airbus|boeing|embraer/.test(type)) tags.push("jet");
  if (route?.airline?.name || aircraft?.registered_owner) tags.push("operator");
  if (route?.origin && route?.destination) tags.push("route");
  if (aircraft?.url_photo_thumbnail) tags.push("photo");

  const targeted = HINTS.filter(([categories]) => categories.some((tag) => tag !== "general" && tags.includes(tag)));
  const candidates = targeted.length ? targeted : HINTS;
  const identity = `${p.hex || p.r || p.flight || ""}|${tags.join("|")}|${type}|${route?.airline?.name || aircraft?.registered_owner || ""}`;
  let hash = 0;
  for (const char of identity) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const text = candidates[hash % candidates.length][geek ? 2 : 1];
  const company = route?.airline?.name || aircraft?.registered_owner;
  return company ? text.replaceAll("{company}", esc(company)) : text;
}
