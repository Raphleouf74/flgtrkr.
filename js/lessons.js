function lesson(p, geek) {
    if (p.squawk === "7700")
      return "Squawk 7700 signals a general emergency. Controllers give this flight priority.";
    if (p.alt_baro === "ground")
      return "On the ground, planes steer with the nose wheel, not the wings.";
    if (p.baro_rate > 500)
      return geek
        ? "Climb performance improves as fuel burns off and weight drops."
        : "This plane is climbing, using extra engine power to gain height.";
    if (p.baro_rate < -500)
      return "This plane is descending. Airliners often start down well over 150 km before landing.";
    if (p.alt_baro > 28000)
      return geek
        ? "Up here, pilots usually fly a Mach number instead of an airspeed."
        : "Airliners cruise this high because thin air means less drag and less fuel burned.";
    return "Every plane’s transponder broadcasts its position, which is how you can see it here.";
  }
