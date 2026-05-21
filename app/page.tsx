'use client';

import { useState, useMemo, useEffect } from 'react';
import { Droplets, Timer, Weight, Thermometer, CloudRain, Info, Activity, Zap, FlaskConical, CloudSun, Sun, ThermometerSun, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function HydrationEstimator() {
  // Inputs
  const [weight, setWeight] = useState<number | ''>(70);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  
  const [height, setHeight] = useState<number | ''>(175);
  const [age, setAge] = useState<number | ''>(30);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');

  const [takingCreatine, setTakingCreatine] = useState<boolean>(false);
  const [takingProtein, setTakingProtein] = useState<boolean>(false);
  
  const [duration, setDuration] = useState<number | ''>(60);
  const [intensity, setIntensity] = useState<'low' | 'moderate' | 'high' | 'extreme'>('moderate');
  const [sweatRate, setSweatRate] = useState<'low' | 'average' | 'high'>('average');
  
  const [temperature, setTemperature] = useState<number | ''>(25);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  
  const [humidity, setHumidity] = useState<number | ''>(50);

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('hydrationEstimatorData');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (data.weight !== undefined) setWeight(data.weight);
         
        if (data.weightUnit !== undefined) setWeightUnit(data.weightUnit);
         
        if (data.height !== undefined) setHeight(data.height);
         
        if (data.age !== undefined) setAge(data.age);
         
        if (data.gender !== undefined) setGender(data.gender);
         
        if (data.takingCreatine !== undefined) setTakingCreatine(data.takingCreatine);
         
        if (data.takingProtein !== undefined) setTakingProtein(data.takingProtein);
         
        if (data.duration !== undefined) setDuration(data.duration);
         
        if (data.intensity !== undefined) setIntensity(data.intensity);
         
        if (data.sweatRate !== undefined) setSweatRate(data.sweatRate);
         
        if (data.temperature !== undefined) setTemperature(data.temperature);
         
        if (data.tempUnit !== undefined) setTempUnit(data.tempUnit);
         
        if (data.humidity !== undefined) setHumidity(data.humidity);
      } catch (e) {
        // Fallback to default values if localStorage is corrupted
      }
    }
     
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('hydrationEstimatorData', JSON.stringify({
        weight,
        weightUnit,
        height,
        age,
        gender,
        takingCreatine,
        takingProtein,
        duration,
        intensity,
        sweatRate,
        temperature,
        tempUnit,
        humidity
      }));
    }
  }, [weight, weightUnit, height, age, gender, takingCreatine, takingProtein, duration, intensity, sweatRate, temperature, tempUnit, humidity, isLoaded]);

  // Validation Logic
  const validationErrors = useMemo(() => {
    const errors: Record<string, string> = {};
    
    // Weight
    if (weight !== '') {
      if (weightUnit === 'kg' && (weight < 20 || weight > 300)) errors.weight = 'Valid range: 20-300 kg';
      if (weightUnit === 'lbs' && (weight < 45 || weight > 660)) errors.weight = 'Valid range: 45-660 lbs';
    }
    
    // Height
    if (height !== '') {
      if (weightUnit === 'kg' && (height < 100 || height > 250)) errors.height = 'Valid range: 100-250 cm';
      if (weightUnit === 'lbs' && (height < 40 || height > 100)) errors.height = 'Valid range: 40-100 in';
    }
    
    // Age
    if (age !== '') {
      if (age < 10 || age > 120) errors.age = 'Valid range: 10-120 yrs';
    }
    
    // Duration
    if (duration !== '') {
      if (duration < 0 || duration > 600) errors.duration = 'Valid range: 0-600 min';
    }
    
    // Sliders are naturally constrained, but just in case:
    if (typeof temperature === 'number' && (temperature < (tempUnit === 'C' ? 0 : 32) || temperature > (tempUnit === 'C' ? 50 : 122))) {
      errors.temperature = 'Out of valid range';
    }
    if (typeof humidity === 'number' && (humidity < 0 || humidity > 100)) {
      errors.humidity = '0-100% only';
    }

    return errors;
  }, [weight, weightUnit, height, age, duration, temperature, humidity, tempUnit]);

  // Unit Toggles
  const toggleWeightUnit = (newUnit: 'kg' | 'lbs') => {
    if (newUnit === weightUnit) return;
    if (typeof weight === 'number') {
      if (newUnit === 'lbs') {
        setWeight(Math.round(weight * 2.20462));
      } else {
        setWeight(Math.round(weight / 2.20462));
      }
    }
    if (typeof height === 'number') {
      if (newUnit === 'lbs') {
        setHeight(Math.round(height / 2.54));
      } else {
        setHeight(Math.round(height * 2.54));
      }
    }
    setWeightUnit(newUnit);
  };

  const toggleTempUnit = (newUnit: 'C' | 'F') => {
    if (newUnit === tempUnit) return;
    const t = typeof temperature === 'number' ? temperature : 0;
    if (newUnit === 'F') {
      setTemperature(Math.round(t * 9 / 5 + 32));
    } else {
      setTemperature(Math.round((t - 32) * 5 / 9));
    }
    setTempUnit(newUnit);
  };

  // Real-time calculation
  const results = useMemo(() => {
    const w = typeof weight === 'number' ? weight : 0;
    const d = typeof duration === 'number' ? duration : 0;
    const h = typeof height === 'number' ? height : 0;
    const a = typeof age === 'number' ? age : 0;
    const t = typeof temperature === 'number' ? temperature : (tempUnit === 'C' ? 25 : 77);
    const hum = typeof humidity === 'number' ? humidity : 50;

    // Convert internally to metric for calculation
    const weightKg = weightUnit === 'kg' ? w : w / 2.20462;
    const heightCm = weightUnit === 'kg' ? h : h * 2.54;
    const tempC = tempUnit === 'C' ? t : (t - 32) * 5 / 9;

    // Formula Step 1: Base Hydration (Body weight, height, age, gender)
    let baseMultiplier = 0.035; // default 35ml per kg
    if (a > 0 && a < 30) baseMultiplier = 0.040;
    else if (a > 55) baseMultiplier = 0.030;
    
    // Females typically have a slightly lower total body water percentage
    if (gender === 'female') {
      baseMultiplier *= 0.9;
    }

    let baseHydration = weightKg * baseMultiplier;

    // Taller people have slightly higher needs for identical weight (more surface area)
    if (heightCm > 175) {
      baseHydration += (heightCm - 175) * 0.005; // 5ml extra per cm over 175
    }

    // Formula Step 2: Supplements
    // Protein powder requires ~250-300ml per scoop (assuming 1 scoop)
    const proteinModifier = takingProtein ? 0.3 : 0;
    // Creatine causes water retention -> requires more water
    const creatineModifier = takingCreatine ? 0.5 : 0;

    // Physiological Modifiers
    const intensityMultiplier = intensity === 'low' ? 0.75 : (intensity === 'high' ? 1.25 : (intensity === 'extreme' ? 1.75 : 1.0));
    const sweatRateMultiplier = sweatRate === 'low' ? 0.8 : (sweatRate === 'high' ? 1.3 : 1.0);

    // Formula Step 3: Activity Modifier (Add 0.5L for every 60 mins, scaled by intensity and sweat rate)
    const activityModifier = (d / 60) * 0.5 * intensityMultiplier * sweatRateMultiplier;

    // Formula Step 4: Climate (Temp > 25°C -> +0.25L per 5 deg, scaled by sweat rate)
    let climateTempModifier = 0;
    if (tempC > 25) {
      // Using continuous proportion (t-25)/5
      climateTempModifier = ((tempC - 25) / 5) * 0.25 * sweatRateMultiplier;
    }

    let subtotal = baseHydration + activityModifier + climateTempModifier + proteinModifier + creatineModifier;
    let humidityMultiplier = 1;

    // Formula Step 5: Climate (Humidity > 60% -> Add 10% to TOTAL)
    if (hum > 60) {
      subtotal *= 1.1;
      humidityMultiplier = 1.1;
    }

    // Calculate Climate Stress / Heat Index (0 - 100)
    const tempPoints = Math.max(0, (tempC - 10) / 30) * 60; // 10°C to 40°C scales from 0 to 60 points
    const humidityPoints = (hum / 100) * 40; // Humidity scales from 0 to 40 points
    let stressScore = Math.min(100, Math.max(0, tempPoints + humidityPoints));

    let stressLabel = 'Low';
    let stressBgColor = 'bg-blue-400';
    let stressTextColor = 'text-blue-400';
    let stressMessage = 'Standard conditions detected. Maintain steady hydration intervals throughout activity.';
    let advice = ['Steady sips every 15m', 'Basic sweat monitoring'];
    let stressIcon = CloudSun;
    
    if (stressScore > 80) {
      stressLabel = 'Extreme';
      stressBgColor = 'bg-red-500';
      stressTextColor = 'text-red-400';
      stressMessage = 'Extreme climate stress! High risk of dehydration and heat exhaustion.';
      advice = ['Mandatory electrolyes', 'Reduce intensity -20%', 'Cold water immersion', 'Pre-cool body before start'];
      stressIcon = Flame;
    } else if (stressScore > 55) {
      stressLabel = 'High';
      stressBgColor = 'bg-orange-500';
      stressTextColor = 'text-orange-400';
      stressMessage = 'High climate stress detected. Heavy fluid Loss expected.';
      advice = ['Double electrolyte dosage', 'Utilize shade intervals', 'Aggressive post-workout rehydration'];
      stressIcon = ThermometerSun;
    } else if (stressScore > 35) {
      stressLabel = 'Moderate';
      stressBgColor = 'bg-green-400';
      stressTextColor = 'text-green-400';
      stressMessage = 'Moderate environmental stress. Increased sweating anticipated.';
      advice = ['Increase fluid intake by 10%', 'Wear breathable gear', 'Monitor heart rate drift'];
      stressIcon = Sun;
    }

    const exactLiters = subtotal;
    const exactOunces = exactLiters * 33.814;

    // Electrolyte Calculation (mg per Liter)
    // Base Sodium: 500mg, scales with heat stress
    let sodiumPerLiter = 500;
    
    // Base adjustments from climate
    if (stressScore > 80) sodiumPerLiter = 1000;
    else if (stressScore > 55) sodiumPerLiter = 800;
    else if (stressScore > 35) sodiumPerLiter = 600;
    
    // Intensity adjustments
    if (intensity === 'high') sodiumPerLiter += 200;
    if (intensity === 'extreme') sodiumPerLiter += 400;

    // Sweat rate multiplier for electrolytes concentration
    const sweatElectrolyteMultiplier = sweatRate === 'low' ? 0.8 : (sweatRate === 'high' ? 1.4 : 1.0);
    sodiumPerLiter = Math.round(sodiumPerLiter * sweatElectrolyteMultiplier);
    
    // Cap sodium per liter to a reasonable maximum to avoid toxicity defaults
    sodiumPerLiter = Math.min(sodiumPerLiter, 1500);

    // Dynamic ratios based on intensity and sweat rate
    // Harder workouts deplete slightly differently
    const potassiumRatio = (intensity === 'extreme' || sweatRate === 'high') ? 0.30 : 0.25; 
    const magnesiumRatio = (intensity === 'extreme' || sweatRate === 'high') ? 0.10 : 0.08;

    const totalSodium = Math.round(exactLiters * sodiumPerLiter);
    const totalPotassium = Math.round(totalSodium * potassiumRatio);
    const totalMagnesium = Math.round(totalSodium * magnesiumRatio);

    // Pacing Calculation
    // Daily Flow: divided over 16 waking hours
    const dailyOuncesPerHour = exactOunces / 16;
    
    // Workout Target: activity modifier + climate adjustment proportional to activity
    // base activity gives 0.5L / hr. We convert activityModifier & tempModifier
    const workoutLiters = activityModifier + (climateTempModifier * (d / 1440)); // rough proportion of climate to the workout
    const workoutOunces = activityModifier > 0 ? (activityModifier * 33.814) : 0;

    return {
      liters: exactLiters.toFixed(2),
      ounces: exactOunces.toFixed(0),
      breakdown: {
        base: baseHydration.toFixed(2),
        supps: (proteinModifier + creatineModifier).toFixed(2),
        activity: activityModifier.toFixed(2),
        temp: climateTempModifier.toFixed(2),
        multiplierActive: hum > 60
      },
      climateStress: {
        score: stressScore,
        tempPoints,
        humidityPoints,
        label: stressLabel,
        bgColor: stressBgColor,
        textColor: stressTextColor,
        message: stressMessage,
        advice: advice,
        Icon: stressIcon
      },
      electrolytes: {
        sodium: totalSodium,
        potassium: totalPotassium,
        magnesium: totalMagnesium,
        concentration: sodiumPerLiter,
        isCritical: stressScore > 55 || d > 90
      },
      pacing: {
        hourly: dailyOuncesPerHour,
        workout: workoutOunces
      }
    };
  }, [weight, weightUnit, height, age, takingCreatine, takingProtein, duration, temperature, tempUnit, humidity, gender, intensity, sweatRate]);

  // Handle sliders natively according to unit
  const minTemp = tempUnit === 'C' ? 0 : 32;
  const maxTemp = tempUnit === 'C' ? 50 : 122;

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { 
        staggerChildren: 0.08,
        delayChildren: 0.1
      } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { type: "spring" as const, stiffness: 300, damping: 28 } 
    }
  };

  return (
    <div className="relative min-h-screen text-slate-200 font-sans selection:bg-cyan-500/30 overflow-hidden bg-[#020815]">
      {/* Animated Deep Water Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.15, 0.25, 0.15],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-[radial-gradient(circle,_rgba(29,78,216,0.4)_0%,_transparent_60%)] transform-gpu"
          style={{ willChange: "transform, opacity" }}
        />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-[-10%] right-[-10%] w-[70vw] h-[70vw] rounded-full bg-[radial-gradient(circle,_rgba(8,145,178,0.3)_0%,_transparent_60%)] transform-gpu"
          style={{ willChange: "transform, opacity" }}
        />
      </div>

      <div className="relative z-10 w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-6 flex flex-col min-h-screen pt-8 md:pt-12">
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 xl:mb-12 gap-4"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.4)]">
              <Droplets className="w-7 h-7 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black font-outfit tracking-tight text-white uppercase drop-shadow-md leading-tight">
                Hydration <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 block sm:inline">Estimator</span>
              </h1>
              <p className="text-[10px] sm:text-xs md:text-sm text-cyan-200/60 font-medium tracking-widest uppercase mt-0.5">Daily Athlete Protocol</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="px-4 py-1.5 bg-[#0a1931]/60 backdrop-blur-md border border-cyan-900/40 rounded-full text-[10px] sm:text-xs font-bold text-cyan-400 uppercase tracking-widest shadow-inner">Precision Protocol</div>
            <div className="px-4 py-1.5 bg-blue-900/30 backdrop-blur-md border border-blue-500/30 rounded-full text-[10px] sm:text-xs font-bold text-blue-300 uppercase tracking-widest shadow-inner">
              {weightUnit === 'kg' && tempUnit === 'C' ? 'Metric' : 'Imperial'} Units Active
            </div>
          </div>
        </motion.header>

        {/* Main Bento Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 xl:grid-rows-6 gap-4 md:gap-6 flex-grow"
        >
          {/* Main Output Card - Placed first in DOM for mobile hierarchy, but positioned via grid on desktop */}
          <motion.div variants={itemVariants} className="md:col-span-2 xl:col-span-6 xl:row-span-4 xl:col-start-4 xl:row-start-1 bg-gradient-to-br from-blue-700 via-cyan-600 to-blue-800 rounded-[2rem] md:rounded-[2.5rem] p-6 sm:p-8 lg:p-12 flex flex-col text-white shadow-[0_30px_60px_rgba(6,182,212,0.25)] justify-between relative overflow-hidden group border border-white/10 order-first xl:order-none">
            {/* Animated Water Graphic inside Output */}
            <div className="absolute -bottom-24 -inset-x-24 h-64 bg-[radial-gradient(ellipse_at_center,_rgba(34,211,238,0.4)_0%,_transparent_70%)] rounded-full mix-blend-screen group-hover:scale-105 transition-all duration-1000 ease-out pointer-events-none transform-gpu"></div>
            <div className="absolute bottom-0 left-0 right-0 h-40 opacity-20 pointer-events-none overflow-hidden rounded-b-[2.5rem]">
              <motion.div
                animate={{ x: ["0%", "-50%"] }}
                transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
                className="w-[200%] h-full bg-gradient-to-t from-cyan-400/40 to-transparent rounded-t-[100%] origin-bottom"
                style={{ willChange: "transform" }}
              />
            </div>

            <div className="relative z-10">
              <span className="text-sm font-bold opacity-80 uppercase tracking-[0.2em] mb-4 flex items-center gap-2 drop-shadow-md">
                <Activity className="w-5 h-5 text-cyan-200" />
                Recommended Intake
              </span>
              <div className="flex flex-col justify-center py-6 lg:py-10">
                <div className="flex items-baseline gap-3 mb-2 drop-shadow-2xl">
                  <motion.span 
                    key={`liters-${results.liters}`}
                    initial={{ scale: 1.05, color: "#cffafe", textShadow: "0 0 40px rgba(103,232,249,0.8)" }}
                    animate={{ scale: 1, color: "#ffffff", textShadow: "0 0 30px rgba(255,255,255,0.3)" }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black font-outfit leading-none tracking-tighter tabular-nums inline-block origin-left"
                  >
                    {results.liters}
                  </motion.span>
                  <span className="text-2xl sm:text-3xl lg:text-4xl font-bold text-cyan-100">Liters</span>
                </div>
                <div className="h-px w-full bg-white/20 my-6 lg:my-8 shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>
                <div className="flex items-baseline gap-3">
                  <motion.span 
                    key={`ounces-${results.ounces}`}
                    initial={{ scale: 1.05, color: "#cffafe", textShadow: "0 0 30px rgba(103,232,249,0.5)" }}
                    animate={{ scale: 1, color: "#ffffff", textShadow: "0 0 10px rgba(255,255,255,0.2)" }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className="text-4xl sm:text-5xl lg:text-6xl font-black font-outfit leading-none tracking-tighter tabular-nums inline-block origin-left"
                  >
                    {results.ounces}
                  </motion.span>
                  <span className="text-lg sm:text-xl lg:text-2xl font-bold text-cyan-100/80">Ounces</span>
                </div>

                {/* Pacing Guide */}
                <div className="mt-8 bg-cyan-950/40 rounded-xl p-4 sm:p-5 border border-cyan-800/30 grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] font-bold text-cyan-200/60 uppercase tracking-widest block mb-2 sm:mb-3">Daily Flow</span>
                    <div className="flex items-baseline gap-2 flex-wrap">
                       <span className="text-2xl sm:text-3xl font-black font-outfit text-cyan-400 tabular-nums">{results.pacing.hourly.toFixed(1)}</span>
                       <span className="text-[10px] sm:text-xs font-bold text-cyan-100/80 uppercase">oz/hr</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-cyan-200/60 uppercase tracking-widest block mb-2 sm:mb-3">Workout Target</span>
                    <div className="flex items-baseline gap-2 flex-wrap">
                       <span className="text-2xl sm:text-3xl font-black font-outfit text-blue-400 tabular-nums">{results.pacing.workout.toFixed(0)}</span>
                       <span className="text-[10px] sm:text-xs font-bold text-cyan-100/80 uppercase">oz</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-4 flex flex-col gap-3 bg-[#0a1931]/40 backdrop-blur-md p-5 rounded-2xl border border-white/20 shadow-inner">
              <div className="flex justify-between items-end w-full">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-cyan-200/80">Climate Sensitivity</span>
                  <div className="flex gap-2 mt-0.5">
                    <span className="text-[9px] font-black font-outfit text-orange-400 opacity-80 uppercase tracking-tighter">Temp: {Math.round((results.climateStress.tempPoints / results.climateStress.score) * 100 || 0)}%</span>
                    <span className="text-[9px] font-black font-outfit text-cyan-400 opacity-80 uppercase tracking-tighter">Humid: {Math.round((results.climateStress.humidityPoints / results.climateStress.score) * 100 || 0)}%</span>
                  </div>
                </div>
                <span className={`text-[10px] sm:text-xs font-black font-outfit uppercase tracking-widest ${results.climateStress.textColor}`}>
                  {results.climateStress.label}
                </span>
              </div>
              <div className="w-full h-2.5 bg-[#020815]/80 rounded-full overflow-hidden shadow-inner flex relative border border-cyan-900/30">
                <motion.div 
                  className={`absolute top-0 left-0 bottom-0 w-full ${results.climateStress.bgColor} rounded-full z-10 origin-left`}
                  animate={{ scaleX: results.climateStress.score / 100 }}
                  transition={{ type: "spring", stiffness: 150, damping: 25 }}
                  style={{ willChange: "transform" }}
                />
                <div className="absolute top-0 bottom-0 left-[35%] w-[2px] bg-white/20 z-20"></div>
                <div className="absolute top-0 bottom-0 left-[55%] w-[2px] bg-white/20 z-20"></div>
                <div className="absolute top-0 bottom-0 left-[80%] w-[2px] bg-white/20 z-20"></div>
              </div>
              <div className="flex items-start gap-3 mt-1 relative">
                <motion.div
                  key={results.climateStress.label}
                  initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="flex-shrink-0 mt-1"
                >
                  <results.climateStress.Icon className={`w-8 h-8 drop-shadow-lg ${results.climateStress.textColor}`} />
                </motion.div>
                <div className="flex flex-col gap-2">
                  <p className="text-xs sm:text-sm font-medium leading-normal text-cyan-50">
                    {results.climateStress.message}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {results.climateStress.advice.map((item, idx) => (
                      <span key={idx} className="text-[9px] font-bold px-2 py-0.5 rounded bg-white/5 border border-white/10 text-cyan-200/70 uppercase tracking-wider">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Body Metrics Card */}
          <motion.div variants={itemVariants} className="xl:col-span-3 xl:row-span-2 xl:col-start-1 xl:row-start-1 bg-[#061224]/80 backdrop-blur-xl border border-cyan-900/30 shadow-[0_8px_30px_rgba(0,0,0,0.4)] rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-6 flex flex-col justify-between hover:border-cyan-500/50 transition-colors group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10 flex items-center justify-between mb-4">
              <span className="text-xs lg:text-sm font-bold text-cyan-500/80 uppercase tracking-widest flex items-center gap-2">
                <Weight className="w-4 h-4 shrink-0" /> <span className="hidden sm:inline">Body</span> Metrics
              </span>
              <div className="flex bg-[#020815] rounded-lg p-1 border border-cyan-900/50 shadow-inner">
                <button onClick={() => toggleWeightUnit('kg')} className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all ${weightUnit==='kg' ? 'bg-cyan-600 text-white shadow-[0_0_10px_rgba(6,182,212,0.5)]' : 'text-slate-400 hover:text-slate-200'}`}>KG/CM</button>
                <button onClick={() => toggleWeightUnit('lbs')} className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all ${weightUnit==='lbs' ? 'bg-cyan-600 text-white shadow-[0_0_10px_rgba(6,182,212,0.5)]' : 'text-slate-400 hover:text-slate-200'}`}>LBS/IN</button>
              </div>
            </div>
            
            <div className="relative z-10 flex flex-col gap-4">
              {/* Weight */}
              <div className="flex flex-col gap-1">
                <div className={`flex items-center justify-between bg-[#0a1931]/50 hover:bg-[#0a1931]/80 rounded-xl p-3 border transition-all ${validationErrors.weight ? 'border-red-500/60 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'border-cyan-900/30 hover:border-cyan-700/50 focus-within:border-cyan-400 focus-within:shadow-[0_0_15px_rgba(34,211,238,0.15)]'} group/input`}>
                   <span className="text-xs font-bold text-slate-300 uppercase">Weight</span>
                   <div className="flex items-baseline gap-1">
                     <input type="number" min="0" value={weight} onChange={e=>setWeight(e.target.value===''? '':Number(e.target.value))} className={`w-16 bg-transparent text-right text-xl md:text-2xl font-black font-outfit p-0 border-none outline-none focus:ring-0 tabular-nums ${validationErrors.weight ? 'text-red-400' : 'text-white'}`} />
                     <span className={`text-[10px] font-bold uppercase ${validationErrors.weight ? 'text-red-500' : 'text-cyan-500'}`}>{weightUnit}</span>
                   </div>
                </div>
                {validationErrors.weight && <span className="text-[10px] text-red-400 font-bold px-2">{validationErrors.weight}</span>}
              </div>
              {/* Height */}
              <div className="flex flex-col gap-1">
                <div className={`flex items-center justify-between bg-[#0a1931]/50 hover:bg-[#0a1931]/80 rounded-xl p-3 border transition-all ${validationErrors.height ? 'border-red-500/60 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'border-cyan-900/30 hover:border-cyan-700/50 focus-within:border-cyan-400 focus-within:shadow-[0_0_15px_rgba(34,211,238,0.15)]'} group/input`}>
                   <span className="text-xs font-bold text-slate-300 uppercase">Height</span>
                   <div className="flex items-baseline gap-1">
                     <input type="number" min="0" value={height} onChange={e=>setHeight(e.target.value===''? '':Number(e.target.value))} className={`w-16 bg-transparent text-right text-xl md:text-2xl font-black font-outfit p-0 border-none outline-none focus:ring-0 tabular-nums ${validationErrors.height ? 'text-red-400' : 'text-white'}`} />
                     <span className={`text-[10px] font-bold uppercase ${validationErrors.height ? 'text-red-500' : 'text-cyan-500'}`}>{weightUnit === 'kg' ? 'cm' : 'in'}</span>
                   </div>
                </div>
                {validationErrors.height && <span className="text-[10px] text-red-400 font-bold px-2">{validationErrors.height}</span>}
              </div>
              {/* Age */}
              <div className="flex flex-col gap-1">
                 <div className={`flex items-center justify-between bg-[#0a1931]/50 hover:bg-[#0a1931]/80 rounded-xl p-3 border transition-all ${validationErrors.age ? 'border-red-500/60 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'border-cyan-900/30 hover:border-cyan-700/50 focus-within:border-cyan-400 focus-within:shadow-[0_0_15px_rgba(34,211,238,0.15)]'} group/input`}>
                   <span className="text-xs font-bold text-slate-300 uppercase">Age</span>
                   <div className="flex items-baseline gap-1">
                     <input type="number" min="0" value={age} onChange={e=>setAge(e.target.value===''? '':Number(e.target.value))} className={`w-16 bg-transparent text-right text-xl md:text-2xl font-black font-outfit p-0 border-none outline-none focus:ring-0 tabular-nums ${validationErrors.age ? 'text-red-400' : 'text-white'}`} />
                     <span className={`text-[10px] font-bold uppercase ${validationErrors.age ? 'text-red-500' : 'text-cyan-500'}`}>YRS</span>
                   </div>
                </div>
                {validationErrors.age && <span className="text-[10px] text-red-400 font-bold px-2">{validationErrors.age}</span>}
              </div>
              {/* Gender */}
              <div className="flex flex-col gap-1 mt-2">
                 <span className="text-xs font-bold text-slate-300 uppercase pl-1 mb-1">Assigned Sex</span>
                 <div className="flex bg-[#0a1931]/50 rounded-xl p-1 border border-cyan-900/30">
                   <button onClick={() => setGender('male')} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${gender === 'male' ? 'bg-cyan-600/30 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.2)] border border-cyan-500/50' : 'text-slate-400 hover:text-slate-200'}`}>MALE</button>
                   <button onClick={() => setGender('female')} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${gender === 'female' ? 'bg-cyan-600/30 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.2)] border border-cyan-500/50' : 'text-slate-400 hover:text-slate-200'}`}>FEMALE</button>
                   <button onClick={() => setGender('other')} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${gender === 'other' ? 'bg-cyan-600/30 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.2)] border border-cyan-500/50' : 'text-slate-400 hover:text-slate-200'}`}>OTHER</button>
                 </div>
              </div>
            </div>
          </motion.div>

          {/* Activity & Supplements Card */}
          <motion.div variants={itemVariants} className="xl:col-span-3 xl:row-span-2 xl:col-start-1 xl:row-start-3 bg-[#061224]/80 backdrop-blur-xl border border-cyan-900/30 shadow-[0_8px_30px_rgba(0,0,0,0.4)] rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-6 flex flex-col justify-between hover:border-cyan-500/50 transition-colors group relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
             <div className="relative z-10 flex items-center justify-between mb-4">
               <span className="text-xs lg:text-sm font-bold text-blue-500/80 uppercase tracking-widest flex items-center gap-2">
                 <Timer className="w-4 h-4 shrink-0" /> Gym & Supps
               </span>
             </div>

             <div className="relative z-10 flex flex-col gap-3">
              {/* Gym Duration */}
              <div className="flex flex-col gap-1">
                <div className={`flex items-center justify-between bg-[#0a1931]/50 hover:bg-[#0a1931]/80 rounded-xl p-3 border transition-all ${validationErrors.duration ? 'border-red-500/60 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'border-cyan-900/30 hover:border-cyan-700/50 focus-within:border-cyan-400 focus-within:shadow-[0_0_15px_rgba(34,211,238,0.15)]'}`}>
                   <span className="text-xs font-bold text-slate-300 uppercase">Daily Workout</span>
                   <div className="flex items-baseline gap-1">
                     <input type="number" min="0" value={duration} onChange={e=>setDuration(e.target.value===''? '':Number(e.target.value))} className={`w-16 bg-transparent text-right text-xl md:text-2xl font-black font-outfit p-0 border-none outline-none focus:ring-0 tabular-nums ${validationErrors.duration ? 'text-red-400' : 'text-white'}`} />
                     <span className={`text-[10px] font-bold uppercase ${validationErrors.duration ? 'text-red-500' : 'text-blue-500'}`}>MIN</span>
                   </div>
                </div>
                {validationErrors.duration && <span className="text-[10px] text-red-400 font-bold px-2">{validationErrors.duration}</span>}
              </div>

              {/* Intensity */}
              <div className="flex flex-col gap-1">
                 <span className="text-[10px] font-bold text-slate-400 uppercase pl-1">Target Intensity</span>
                 <div className="flex bg-[#0a1931]/50 rounded-xl p-1 border border-cyan-900/30">
                   <button onClick={() => setIntensity('low')} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${intensity === 'low' ? 'bg-blue-600/30 text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.2)] border border-blue-500/50' : 'text-slate-500 hover:text-slate-300'}`}>LOW</button>
                   <button onClick={() => setIntensity('moderate')} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${intensity === 'moderate' ? 'bg-blue-600/30 text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.2)] border border-blue-500/50' : 'text-slate-500 hover:text-slate-300'}`}>MOD</button>
                   <button onClick={() => setIntensity('high')} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${intensity === 'high' ? 'bg-blue-600/30 text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.2)] border border-blue-500/50' : 'text-slate-500 hover:text-slate-300'}`}>HIGH</button>
                   <button onClick={() => setIntensity('extreme')} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${intensity === 'extreme' ? 'bg-red-600/30 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.2)] border border-red-500/50' : 'text-slate-500 hover:text-slate-300'}`}>EXTR</button>
                 </div>
              </div>

              {/* Sweat Rate */}
              <div className="flex flex-col gap-1 mb-1">
                 <span className="text-[10px] font-bold text-slate-400 uppercase pl-1">Personal Sweat Rate</span>
                 <div className="flex bg-[#0a1931]/50 rounded-xl p-1 border border-cyan-900/30">
                   <button onClick={() => setSweatRate('low')} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${sweatRate === 'low' ? 'bg-cyan-600/30 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.2)] border border-cyan-500/50' : 'text-slate-500 hover:text-slate-300'}`}>LOW</button>
                   <button onClick={() => setSweatRate('average')} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${sweatRate === 'average' ? 'bg-cyan-600/30 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.2)] border border-cyan-500/50' : 'text-slate-500 hover:text-slate-300'}`}>AVG</button>
                   <button onClick={() => setSweatRate('high')} className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${sweatRate === 'high' ? 'bg-cyan-600/30 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.2)] border border-cyan-500/50' : 'text-slate-500 hover:text-slate-300'}`}>HIGH</button>
                 </div>
              </div>

               {/* Creatine */}
               <div className="flex items-center justify-between bg-[#0a1931]/50 rounded-xl p-3 border border-cyan-900/30 cursor-pointer" onClick={() => setTakingCreatine(!takingCreatine)}>
                 <span className="text-xs font-bold text-slate-300 uppercase">Creatine</span>
                 <div className={`w-10 h-5 rounded-full relative transition-colors delay-75 ${takingCreatine ? 'bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]' : 'bg-slate-700/50'}`}>
                   <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all transform ${takingCreatine ? 'translate-x-5' : 'translate-x-0.5'}`}></div>
                 </div>
               </div>

               {/* Protein */}
               <div className="flex items-center justify-between bg-[#0a1931]/50 rounded-xl p-3 border border-cyan-900/30 cursor-pointer" onClick={() => setTakingProtein(!takingProtein)}>
                 <span className="text-xs font-bold text-slate-300 uppercase">Protein Powder</span>
                 <div className={`w-10 h-5 rounded-full relative transition-colors delay-75 ${takingProtein ? 'bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]' : 'bg-slate-700/50'}`}>
                   <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all transform ${takingProtein ? 'translate-x-5' : 'translate-x-0.5'}`}></div>
                 </div>
               </div>
             </div>
          </motion.div>

          {/* Temp Slider */}
          <motion.div variants={itemVariants} className="xl:col-span-3 xl:row-span-2 xl:col-start-10 xl:row-start-1 bg-[#061224]/80 backdrop-blur-xl border border-cyan-900/30 shadow-[0_8px_30px_rgba(0,0,0,0.4)] rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-8 flex flex-col justify-center hover:border-orange-500/40 transition-colors relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-bl from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10 flex items-center justify-between mb-6">
              <span className="text-xs lg:text-sm font-bold text-orange-500/80 uppercase tracking-widest flex items-center gap-2">
                <Thermometer className="w-4 h-4" /> Ambient Temp
              </span>
              <div className="flex flex-col items-end gap-1">
                <div className="flex items-center gap-3">
                  <div className="flex items-baseline gap-1 group/input relative">
                    <input 
                      type="number" 
                      value={temperature} 
                      onChange={e => setTemperature(e.target.value === '' ? '' : Number(e.target.value))}
                      className={`w-14 bg-transparent text-right text-2xl font-black font-outfit p-0 border-none outline-none focus:ring-0 tabular-nums drop-shadow-md z-10 relative ${validationErrors.temperature ? 'text-red-400' : 'text-white'}`}
                    />
                    <span className={`text-lg font-black font-outfit z-10 relative ${validationErrors.temperature ? 'text-red-500' : 'text-white'}`}>°{tempUnit}</span>
                    <div className="absolute -inset-1 sm:-inset-2 rounded-lg bg-white/5 opacity-0 focus-within:opacity-100 transition-opacity pointer-events-none border border-orange-500/30 shadow-[0_0_15px_rgba(249,115,22,0.15)]"></div>
                  </div>
                  <div className="flex bg-[#020815] rounded-lg p-1 border border-cyan-900/50 shadow-inner">
                    <button onClick={() => toggleTempUnit('C')} className={`px-2 py-1 text-[10px] lg:text-xs font-bold rounded transition-all ${tempUnit==='C' ? 'bg-orange-600 text-white shadow-[0_0_10px_rgba(234,88,12,0.5)]' : 'text-slate-400'}`}>°C</button>
                    <button onClick={() => toggleTempUnit('F')} className={`px-2 py-1 text-[10px] lg:text-xs font-bold rounded transition-all ${tempUnit==='F' ? 'bg-orange-600 text-white shadow-[0_0_10px_rgba(234,88,12,0.5)]' : 'text-slate-400'}`}>°F</button>
                  </div>
                </div>
                {validationErrors.temperature && <span className="text-[10px] text-red-400 font-bold px-2">{validationErrors.temperature}</span>}
              </div>
            </div>
            <div className="relative z-10 py-6 shrink-0">
              <div className="w-full h-4 bg-[#0a1931] rounded-full flex items-center px-1 relative shadow-inner">
                <input 
                  type="range" 
                  min={minTemp} 
                  max={maxTemp} 
                  value={typeof temperature === 'number' ? temperature : minTemp} 
                  onChange={e => setTemperature(Number(e.target.value))} 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                />
                <div 
                  className="absolute left-1 right-1 h-2 bg-gradient-to-r from-blue-500 via-orange-400 to-red-500 rounded-full pointer-events-none shadow-[0_0_15px_rgba(249,115,22,0.5)]" 
                  style={{ 
                    clipPath: `inset(0 ${Math.max(0, 100 - Math.max(0, Math.min(100, (((typeof temperature === 'number' ? temperature : minTemp) - minTemp) / (maxTemp - minTemp)) * 100)))}% 0 0)`,
                    transition: 'clip-path 0.1s ease-out'
                  }}
                ></div>
                <motion.div 
                  className="absolute w-4 h-8 lg:h-10 bg-white rounded-full border-4 border-[#020815] shadow-[0_0_15px_rgba(255,255,255,0.7)] pointer-events-none -ml-2 top-1/2 -translate-y-1/2" 
                  style={{ 
                    left: `${Math.max(0, Math.min(100, (((typeof temperature === 'number' ? temperature : minTemp) - minTemp) / (maxTemp - minTemp)) * 100))}%`,
                    willChange: 'left, transform'
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              </div>
            </div>
            <div className="relative z-10 flex justify-between mt-2 text-[10px] lg:text-xs font-bold text-slate-500 tabular-nums tracking-widest uppercase">
              <span>{minTemp}°</span>
              <span className="text-orange-400/50">{tempUnit === 'C' ? 25 : 77}°</span>
              <span>{maxTemp}°</span>
            </div>
          </motion.div>

          {/* Humidity Slider */}
          <motion.div variants={itemVariants} className="xl:col-span-3 xl:row-span-2 xl:col-start-10 xl:row-start-3 bg-[#061224]/80 backdrop-blur-xl border border-cyan-900/30 shadow-[0_8px_30px_rgba(0,0,0,0.4)] rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-8 flex flex-col justify-center hover:border-cyan-400/40 transition-colors relative overflow-hidden group">
             <div className="absolute inset-0 bg-gradient-to-tl from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
             <div className="relative z-10 flex items-center justify-between mb-6">
              <span className="text-xs lg:text-sm font-bold text-cyan-400/80 uppercase tracking-widest flex items-center gap-2">
                <CloudRain className="w-4 h-4" /> Air Humidity
              </span>
              <div className="flex flex-col items-end gap-1">
                <div className="flex items-baseline gap-1 group/input relative">
                  <input 
                    type="number" 
                    value={humidity} 
                    onChange={e => setHumidity(e.target.value === '' ? '' : Number(e.target.value))}
                    className={`w-14 bg-transparent text-right text-2xl font-black font-outfit p-0 border-none outline-none focus:ring-0 tabular-nums drop-shadow-md z-10 relative ${validationErrors.humidity ? 'text-red-400' : 'text-white'}`}
                  />
                  <span className={`text-lg font-black font-outfit z-10 relative ${validationErrors.humidity ? 'text-red-500' : 'text-white'}`}>%</span>
                  <div className="absolute -inset-1 sm:-inset-2 rounded-lg bg-white/5 opacity-0 focus-within:opacity-100 transition-opacity pointer-events-none border border-cyan-500/30 shadow-[0_0_15px_rgba(34,211,238,0.15)]"></div>
                </div>
                {validationErrors.humidity && <span className="text-[10px] text-red-400 font-bold px-2">{validationErrors.humidity}</span>}
              </div>
            </div>
            <div className="relative z-10 py-6 shrink-0">
              <div className="w-full h-4 bg-[#0a1931] rounded-full flex items-center px-1 relative shadow-inner">
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={typeof humidity === 'number' ? humidity : 0} 
                  onChange={e => setHumidity(Number(e.target.value))} 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                />
                <div 
                  className="absolute left-1 right-1 h-2 bg-gradient-to-r from-blue-900 to-cyan-400 rounded-full pointer-events-none shadow-[0_0_15px_rgba(34,211,238,0.6)]" 
                  style={{ 
                    clipPath: `inset(0 ${Math.max(0, 100 - (typeof humidity === 'number' ? Math.max(0, Math.min(100, humidity)) : 0))}% 0 0)`,
                    transition: 'clip-path 0.1s ease-out'
                  }}
                ></div>
                <motion.div 
                  className="absolute w-4 h-8 lg:h-10 bg-white rounded-full border-4 border-[#020815] shadow-[0_0_15px_rgba(255,255,255,0.7)] pointer-events-none -ml-2 top-1/2 -translate-y-1/2" 
                  style={{ 
                    left: `${typeof humidity === 'number' ? Math.max(0, Math.min(100, humidity)) : 0}%`,
                    willChange: 'left, transform'
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              </div>
            </div>
            <div className="relative z-10 flex justify-between mt-2 text-[10px] lg:text-xs font-bold text-slate-500 tracking-widest uppercase">
              <span>0% <span className="hidden sm:inline">DRY</span></span>
              <span>100% <span className="hidden sm:inline">HUMID</span></span>
            </div>
          </motion.div>

          {/* Formula Info Card */}
          <motion.div variants={itemVariants} className="xl:col-span-7 xl:row-span-2 xl:col-start-1 xl:row-start-5 bg-gradient-to-r from-[#061224]/80 to-[#0a1931]/60 backdrop-blur-xl border border-dashed border-cyan-900/50 rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-8 flex flex-col gap-6 lg:gap-10 shadow-[0_8px_30px_rgba(0,0,0,0.3)]">
             <div className="flex-1 flex flex-col justify-center">
                <h3 className="text-xs lg:text-sm font-black font-outfit text-cyan-400 uppercase tracking-[0.2em] mb-4 sm:mb-5 flex items-center gap-2">
                  <Info className="w-4 h-4 shrink-0" /> Protocol Logic
                </h3>
                <ul className="space-y-3 sm:space-y-4 text-[11px] sm:text-xs xl:text-sm">
                  <li className="flex flex-col sm:flex-row sm:items-center justify-between font-semibold text-slate-300 border-b border-cyan-900/40 pb-2 gap-1 sm:gap-0">
                    <span className="flex items-center gap-2 sm:gap-3"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)] shrink-0"></div> BASE (Wgt, Hgt, Age, Sex)</span>
                    <span className="text-white font-mono font-[family-name:var(--font-mono)] tabular-nums pl-4 sm:pl-0">{results.breakdown.base} L</span>
                  </li>
                  <li className="flex flex-col sm:flex-row sm:items-center justify-between font-semibold text-slate-300 border-b border-cyan-900/40 pb-2 gap-1 sm:gap-0">
                    <span className="flex items-center gap-2 sm:gap-3"><div className="w-1.5 h-1.5 bg-purple-400 rounded-full shadow-[0_0_8px_rgba(192,132,252,0.8)] shrink-0"></div> SUPPS: Creatine & Protein</span>
                    <span className="text-purple-300 font-mono font-[family-name:var(--font-mono)] tabular-nums pl-4 sm:pl-0">+{results.breakdown.supps} L</span>
                  </li>
                  <li className="flex flex-col sm:flex-row sm:items-center justify-between font-semibold text-slate-300 border-b border-cyan-900/40 pb-2 gap-1 sm:gap-0">
                    <span className="flex items-center gap-2 sm:gap-3"><div className="w-1.5 h-1.5 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(96,165,250,0.8)] shrink-0"></div> ACTIVITY * Intensity * Sweat Rate</span>
                    <span className="text-blue-300 font-mono font-[family-name:var(--font-mono)] tabular-nums pl-4 sm:pl-0">+{results.breakdown.activity} L</span>
                  </li>
                  <li className="flex flex-col sm:flex-row sm:items-center justify-between font-semibold text-slate-300 border-b border-cyan-900/40 pb-2 gap-1 sm:gap-0">
                    <span className="flex items-center gap-2 sm:gap-3"><div className="w-1.5 h-1.5 bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.8)] shrink-0"></div> CLIMATE * Sweat Rate</span>
                    <span className="text-cyan-300 font-mono font-[family-name:var(--font-mono)] tabular-nums pl-4 sm:pl-0">+{results.breakdown.temp} L</span>
                  </li>
                  <li className="flex flex-col sm:flex-row sm:items-center justify-between font-semibold text-slate-300 gap-1 sm:gap-0">
                    <span className="flex items-center gap-2 sm:gap-3"><div className="w-1.5 h-1.5 bg-cyan-200 rounded-full shadow-[0_0_8px_rgba(165,243,252,0.8)] shrink-0"></div> HUMIDITY: +10%&gt;60%</span>
                    <span className={`font-mono font-[family-name:var(--font-mono)] pl-4 sm:pl-0 ${results.breakdown.multiplierActive ? "text-cyan-300 font-black font-outfit drop-shadow-[0_0_5px_rgba(103,232,249,0.5)]" : "text-slate-500"}`}>
                      {results.breakdown.multiplierActive ? '+10% TOTAL' : '0%'}
                    </span>
                  </li>
                </ul>
             </div>
          </motion.div>

          {/* Electrolyte Card */}
          <motion.div variants={itemVariants} className="xl:col-span-5 xl:row-span-2 xl:col-start-8 xl:row-start-5 bg-[#061224]/90 backdrop-blur-xl border border-cyan-500/20 rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-8 flex flex-col justify-between shadow-[0_15px_35px_rgba(0,0,0,0.5)] group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <Zap className="w-24 h-24 text-cyan-400" />
            </div>
            
            <div className="relative z-10 flex items-center justify-between mb-4">
              <h3 className="text-xs lg:text-sm font-black font-outfit text-white uppercase tracking-[0.2em] flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-cyan-400" /> Electrolyte Ratios
              </h3>
              {results.electrolytes.isCritical && (
                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-red-500/20 border border-red-500/30 rounded text-[9px] font-black font-outfit text-red-400 uppercase tracking-tighter animate-pulse">
                   Critical Need
                </div>
              )}
            </div>

            <div className="relative z-10 grid grid-cols-3 gap-3 mb-6">
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Sodium (Na)</span>
                <span className="text-lg lg:text-xl font-black font-outfit text-white tabular-nums">{results.electrolytes.sodium}mg</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Potassium (K)</span>
                <span className="text-lg lg:text-xl font-black font-outfit text-cyan-400/90 tabular-nums">{results.electrolytes.potassium}mg</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Magnesium (Mg)</span>
                <span className="text-lg lg:text-xl font-black font-outfit text-blue-400/90 tabular-nums">{results.electrolytes.magnesium}mg</span>
              </div>
            </div>

            <div className="relative z-10 p-3 bg-cyan-950/40 rounded-xl border border-cyan-800/30">
               <div className="flex justify-between items-center mb-2">
                 <span className="text-[10px] font-bold text-cyan-200/60 uppercase">Dose Concentration</span>
                 <span className="text-[10px] font-black font-outfit text-cyan-400">{results.electrolytes.concentration}mg / Liter</span>
               </div>
               <div className="w-full h-1 bg-cyan-900/50 rounded-full overflow-hidden mb-3">
                 <motion.div 
                   initial={{ scaleX: 0 }}
                   animate={{ scaleX: results.electrolytes.concentration / 1500 }}
                   transition={{ type: "spring", stiffness: 150, damping: 25 }}
                   className="h-full w-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)] origin-left"
                   style={{ willChange: "transform" }}
                 />
               </div>
               <div className="flex justify-between items-center mb-2 mt-4 border-t border-cyan-900/40 pt-3">
                 <span className="text-[10px] font-bold text-cyan-200/60 uppercase">Electrolyte Balance Profile</span>
               </div>
               <div className="w-full h-2.5 flex rounded-full overflow-hidden gap-0.5">
                 <motion.div 
                   initial={{ width: 0 }}
                   animate={{ width: `${(results.electrolytes.sodium / (results.electrolytes.sodium + results.electrolytes.potassium + results.electrolytes.magnesium)) * 100}%` }}
                   transition={{ type: "spring", stiffness: 100, damping: 20 }}
                   className="h-full bg-white relative group"
                 />
                 <motion.div 
                   initial={{ width: 0 }}
                   animate={{ width: `${(results.electrolytes.potassium / (results.electrolytes.sodium + results.electrolytes.potassium + results.electrolytes.magnesium)) * 100}%` }}
                   transition={{ type: "spring", stiffness: 100, damping: 20 }}
                   className="h-full bg-cyan-400 relative group"
                 />
                 <motion.div 
                   initial={{ width: 0 }}
                   animate={{ width: `${(results.electrolytes.magnesium / (results.electrolytes.sodium + results.electrolytes.potassium + results.electrolytes.magnesium)) * 100}%` }}
                   transition={{ type: "spring", stiffness: 100, damping: 20 }}
                   className="h-full bg-blue-500 relative group"
                 />
               </div>
               <div className="text-[9px] text-slate-400 mt-3 font-medium flex items-center justify-between">
                 <div className="flex gap-3">
                   <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-white rounded-full"></div> Sodium</div>
                   <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></div> Potassium</div>
                   <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> Mag</div>
                 </div>
               </div>
               <div className="text-[10px] text-slate-400 mt-3 font-medium flex items-center gap-2 border-t border-cyan-900/40 pt-2">
                 <div className="w-1 h-1 bg-cyan-500 rounded-full shrink-0"></div>
                 <span>
                   {results.electrolytes.concentration > 750 
                     ? "Use High-Sodium endurance mix or salt tablets." 
                     : "Standard isotonic drink or electrolyte tabs sufficient."}
                 </span>
               </div>
            </div>
          </motion.div>
        </motion.div>

        <motion.footer 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="mt-8 lg:mt-12 mb-4 flex flex-col sm:flex-row justify-between items-center text-[10px] font-bold text-cyan-800 uppercase tracking-[0.2em] gap-6"
        >
          <span className="text-cyan-600">Designed for Athletes & High-Performance Coaches</span>
          <span className="text-cyan-700">© {new Date().getFullYear()} Hydration Systems Inc.</span>
          <div className="flex gap-6">
            <span className="hover:text-cyan-400 cursor-pointer transition-colors duration-300">Privacy</span>
            <span className="hover:text-cyan-400 cursor-pointer transition-colors duration-300">API</span>
            <span className="hover:text-cyan-400 cursor-pointer transition-colors duration-300">Support</span>
          </div>
        </motion.footer>
      </div>
    </div>
  );
}
