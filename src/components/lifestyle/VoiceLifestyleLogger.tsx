import React from 'react';
import {
  Mic,
  MicOff,
  Sparkles,
  CheckCircle2,
  Utensils,
  Droplets,
  Flame,
  Coffee,
  Plus,
  Send,
  Volume2,
  AlertCircle,
  X,
  HelpCircle,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';

export interface ParsedVoiceItem {
  id: string;
  category: 'MEAL' | 'WATER' | 'ACTIVITY' | 'CAFFEINE';
  title: string;
  quantityStr: string;
  valueNumeric: number;
  mealType?: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  calories?: number;
  durationMinutes?: number;
  caffeineMg?: number;
  waterMl?: number;
  rawText: string;
}

interface VoiceLifestyleLoggerProps {
  onLogMeal: (meal: { name: string; calories: number; mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' }) => void;
  onLogWater: (ml: number) => void;
  onLogActivity: (activity: { name: string; durationMinutes: number; caloriesBurned?: number }) => void;
  onLogCaffeine: (mg: number) => void;
}

export const VoiceLifestyleLogger: React.FC<VoiceLifestyleLoggerProps> = ({
  onLogMeal,
  onLogWater,
  onLogActivity,
  onLogCaffeine,
}) => {
  const [isListening, setIsListening] = React.useState(false);
  const [transcript, setTranscript] = React.useState('');
  const [inputText, setInputText] = React.useState('');
  const [parsedItems, setParsedItems] = React.useState<ParsedVoiceItem[]>([]);
  const [speechError, setSpeechError] = React.useState<string | null>(null);
  const [logSuccessNotice, setLogSuccessNotice] = React.useState<string | null>(null);
  const [recognition, setRecognition] = React.useState<any>(null);

  // Initialize Web Speech API if supported
  React.useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
        setSpeechError(null);
      };

      rec.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
        setInputText(currentTranscript);
      };

      rec.onerror = (event: any) => {
        setIsListening(false);
        if (event.error !== 'no-speech') {
          setSpeechError(`Speech recognition notice: ${event.error}. You can also type or click sample commands below.`);
        }
      };

      rec.onend = () => {
        setIsListening(false);
      };

      setRecognition(rec);
    }
  }, []);

  // Voice Recording Toggle
  const toggleListening = () => {
    if (!recognition) {
      setSpeechError('Web Speech API is not supported in this browser environment. Please type or click the voice command presets below.');
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      setSpeechError(null);
      try {
        recognition.start();
      } catch (err: any) {
        setSpeechError('Microphone active or permission required.');
      }
    }
  };

  // Natural Language Command Parser Engine
  const parseNaturalLanguageCommand = (text: string): ParsedVoiceItem[] => {
    if (!text.trim()) return [];

    const lower = text.toLowerCase();
    const items: ParsedVoiceItem[] = [];

    // Helper: Extract calorie numbers
    const calMatch = lower.match(/(\d+)\s*(cal|calories|kcal)/i);
    const extractedCal = calMatch ? parseInt(calMatch[1], 10) : undefined;

    // Helper: Extract duration in minutes
    const durMatch = lower.match(/(\d+)\s*(min|mins|minute|minutes|hr|hour|hours)/i);
    let extractedDur = durMatch ? parseInt(durMatch[1], 10) : undefined;
    if (durMatch && (durMatch[2].startsWith('hr') || durMatch[2].startsWith('hour'))) {
      extractedDur = (extractedDur || 1) * 60;
    }

    // Helper: Extract water amount in ml or glasses/bottles
    let extractedMl = 0;
    const mlMatch = lower.match(/(\d+)\s*(ml|milliliters|millilitres)/i);
    const glassMatch = lower.match(/(\d+)\s*(glass|glasses|cup|cups)/i);
    const bottleMatch = lower.match(/(\d+)\s*(bottle|bottles)/i);
    const literMatch = lower.match(/(\d+(?:\.\d+)?)\s*(l|liter|liters|litre|litres)/i);

    if (mlMatch) {
      extractedMl = parseInt(mlMatch[1], 10);
    } else if (glassMatch) {
      extractedMl = parseInt(glassMatch[1], 10) * 250;
    } else if (bottleMatch) {
      extractedMl = parseInt(bottleMatch[1], 10) * 500;
    } else if (literMatch) {
      extractedMl = Math.round(parseFloat(literMatch[1]) * 1000);
    }

    // 1. Water Intake Detection
    const hasWaterKey =
      lower.includes('water') ||
      lower.includes('drank') ||
      lower.includes('hydration') ||
      lower.includes('fluid') ||
      extractedMl > 0;

    if (hasWaterKey) {
      const finalMl = extractedMl > 0 ? extractedMl : 250;
      items.push({
        id: `voice_water_${Date.now()}_${Math.random()}`,
        category: 'WATER',
        title: 'Hydration Log',
        quantityStr: `${finalMl} mL`,
        valueNumeric: finalMl,
        waterMl: finalMl,
        rawText: text,
      });
    }

    // 2. Meal / Food Intake Detection
    const hasMealKey =
      lower.includes('ate') ||
      lower.includes('had') ||
      lower.includes('eating') ||
      lower.includes('breakfast') ||
      lower.includes('lunch') ||
      lower.includes('dinner') ||
      lower.includes('snack') ||
      lower.includes('salad') ||
      lower.includes('chicken') ||
      lower.includes('oatmeal') ||
      lower.includes('rice') ||
      lower.includes('sandwich') ||
      lower.includes('wrap') ||
      lower.includes('food') ||
      lower.includes('meal') ||
      (extractedCal && !lower.includes('burned') && !lower.includes('run'));

    if (hasMealKey) {
      // Determine meal type
      let mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' = 'Lunch';
      if (lower.includes('breakfast') || lower.includes('oatmeal') || lower.includes('egg')) {
        mealType = 'Breakfast';
      } else if (lower.includes('dinner') || lower.includes('steak') || lower.includes('pasta')) {
        mealType = 'Dinner';
      } else if (lower.includes('snack') || lower.includes('apple') || lower.includes('nuts') || lower.includes('bar')) {
        mealType = 'Snack';
      } else if (lower.includes('lunch') || lower.includes('salad') || lower.includes('sandwich') || lower.includes('wrap')) {
        mealType = 'Lunch';
      }

      // Clean food name
      let foodName = text
        .replace(/drank\s+\d+\s*(ml|glasses|water|l)/gi, '')
        .replace(/and\s+drank.*$/gi, '')
        .replace(/drank.*$/gi, '')
        .replace(/with\s+\d+\s*(cal|calories|kcal)/gi, '')
        .replace(/for\s+(breakfast|lunch|dinner|snack)/gi, '')
        .replace(/i\s+(ate|had)\s+(a|an)?/gi, '')
        .trim();

      if (!foodName || foodName.length < 3) {
        foodName = 'Balanced Healthy Meal';
      }
      foodName = foodName.charAt(0).toUpperCase() + foodName.slice(1);

      const calories = extractedCal || 380;

      items.push({
        id: `voice_meal_${Date.now()}_${Math.random()}`,
        category: 'MEAL',
        title: foodName,
        quantityStr: `${calories} kcal (${mealType})`,
        valueNumeric: calories,
        mealType,
        calories,
        rawText: text,
      });
    }

    // 3. Physical Activity / Exercise Detection
    const hasActivityKey =
      lower.includes('walk') ||
      lower.includes('walked') ||
      lower.includes('walking') ||
      lower.includes('run') ||
      lower.includes('ran') ||
      lower.includes('running') ||
      lower.includes('jog') ||
      lower.includes('jogging') ||
      lower.includes('cycle') ||
      lower.includes('cycling') ||
      lower.includes('bike') ||
      lower.includes('workout') ||
      lower.includes('gym') ||
      lower.includes('yoga') ||
      lower.includes('swim') ||
      lower.includes('swimming') ||
      lower.includes('exercise') ||
      (extractedDur && (lower.includes('burned') || lower.includes('activity')));

    if (hasActivityKey) {
      let actName = 'Physical Activity';
      if (lower.includes('run') || lower.includes('jog')) actName = 'Running / Jogging';
      else if (lower.includes('walk')) actName = 'Outdoor Brisk Walking';
      else if (lower.includes('cycle') || lower.includes('bike')) actName = 'Cycling Session';
      else if (lower.includes('yoga')) actName = 'Yoga & Mobility Flow';
      else if (lower.includes('gym') || lower.includes('workout')) actName = 'Gym Strength Workout';
      else if (lower.includes('swim')) actName = 'Swimming Laps';

      const duration = extractedDur || 30;
      const burnedCals = lower.includes('burned') && extractedCal ? extractedCal : Math.round(duration * 7.2);

      items.push({
        id: `voice_act_${Date.now()}_${Math.random()}`,
        category: 'ACTIVITY',
        title: actName,
        quantityStr: `${duration} mins (~${burnedCals} kcal)`,
        valueNumeric: duration,
        durationMinutes: duration,
        calories: burnedCals,
        rawText: text,
      });
    }

    // 4. Caffeine Detection
    const hasCaffeineKey =
      lower.includes('coffee') ||
      lower.includes('espresso') ||
      lower.includes('latte') ||
      lower.includes('caffeine') ||
      lower.includes('cappuccino') ||
      lower.includes('tea') ||
      lower.includes('energy drink');

    if (hasCaffeineKey) {
      let caffeineMg = 80;
      const mgMatch = lower.match(/(\d+)\s*(mg|milligrams)/i);
      if (mgMatch) {
        caffeineMg = parseInt(mgMatch[1], 10);
      } else if (lower.includes('double espresso') || lower.includes('cold brew')) {
        caffeineMg = 150;
      } else if (lower.includes('tea')) {
        caffeineMg = 40;
      }

      items.push({
        id: `voice_caf_${Date.now()}_${Math.random()}`,
        category: 'CAFFEINE',
        title: lower.includes('espresso') ? 'Double Espresso' : lower.includes('tea') ? 'Green Tea' : 'Coffee Intake',
        quantityStr: `${caffeineMg} mg caffeine`,
        valueNumeric: caffeineMg,
        caffeineMg,
        rawText: text,
      });
    }

    return items;
  };

  // Process text command
  const handleParseText = (textToParse?: string) => {
    const text = textToParse !== undefined ? textToParse : inputText;
    if (!text.trim()) return;

    const parsed = parseNaturalLanguageCommand(text);
    setParsedItems(parsed);
    setLogSuccessNotice(null);

    if (parsed.length === 0) {
      setSpeechError('Could not interpret specific lifestyle metrics. Try commands like "Ate chicken salad for lunch 450 cal and drank 500ml water".');
    } else {
      setSpeechError(null);
    }
  };

  // Preset Sample Commands for 1-Click Voice Command Testing
  const handleApplyPreset = (presetText: string) => {
    setInputText(presetText);
    setTranscript(presetText);
    handleParseText(presetText);
  };

  // Confirm and apply parsed items to main state
  const handleConfirmLogAll = () => {
    if (parsedItems.length === 0) return;

    let loggedNames: string[] = [];

    parsedItems.forEach((item) => {
      if (item.category === 'WATER' && item.waterMl) {
        onLogWater(item.waterMl);
        loggedNames.push(`+${item.waterMl} mL Water`);
      } else if (item.category === 'MEAL' && item.calories) {
        onLogMeal({
          name: item.title,
          calories: item.calories,
          mealType: item.mealType || 'Lunch',
        });
        loggedNames.push(`${item.title} (${item.calories} kcal)`);
      } else if (item.category === 'ACTIVITY' && item.durationMinutes) {
        onLogActivity({
          name: item.title,
          durationMinutes: item.durationMinutes,
          caloriesBurned: item.calories,
        });
        loggedNames.push(`${item.title} (${item.durationMinutes}m)`);
      } else if (item.category === 'CAFFEINE' && item.caffeineMg) {
        onLogCaffeine(item.caffeineMg);
        loggedNames.push(`${item.caffeineMg}mg Caffeine`);
      }
    });

    setLogSuccessNotice(`✅ Successfully logged: ${loggedNames.join(' • ')}`);
    setParsedItems([]);
    setInputText('');
    setTranscript('');

    setTimeout(() => {
      setLogSuccessNotice(null);
    }, 4500);
  };

  const removeItem = (id: string) => {
    setParsedItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="p-6 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 rounded-2xl border border-cyan-500/30 shadow-xl space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-1">
            <Mic className="w-4 h-4 animate-pulse text-cyan-400" />
            AI Voice-to-Text Natural Language Logger
          </div>
          <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight">
            Log Meals, Water & Activity by Voice
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Speak naturally to log daily food, hydration, workouts, and caffeine. LifeSphere AI extracts quantities and updates your daily metrics in real time.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-[10px] font-bold flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            Speech-to-Metric Engine
          </span>
        </div>
      </div>

      {/* Main Microphone & Natural Language Voice Input Bar */}
      <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Microphone Action Button */}
          <button
            onClick={toggleListening}
            className={`w-full md:w-auto px-6 py-3.5 rounded-2xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all shadow-xl shrink-0 ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse ring-4 ring-rose-500/30'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-cyan-500/20 active:scale-95'
            }`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            <span>{isListening ? 'Stop Listening...' : 'Tap & Speak Command'}</span>
          </button>

          {/* Natural Language Input Field */}
          <div className="flex-1 w-full flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                setTranscript(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleParseText();
              }}
              placeholder='e.g. "Ate grilled chicken salad for lunch 450 cal and drank 500ml water"'
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <button
              onClick={() => handleParseText()}
              className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition-all border border-slate-700 shrink-0 flex items-center gap-1.5"
            >
              <Send className="w-4 h-4 text-cyan-400" />
              <span>Parse</span>
            </button>
          </div>
        </div>

        {/* Live Recording Waveform & Audio Status HUD */}
        {isListening && (
          <div className="p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-xl text-xs text-cyan-300 flex items-center justify-between gap-3 animate-pulse">
            <div className="flex items-center gap-2 font-mono">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span>Listening to voice input... speak clearly into microphone.</span>
            </div>
            {/* Visualizer bars */}
            <div className="flex items-center gap-1">
              <div className="w-1 h-4 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1 h-6 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1 h-3 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              <div className="w-1 h-5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '450ms' }} />
            </div>
          </div>
        )}

        {/* Speech Error / Notice */}
        {speechError && (
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-300 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{speechError}</span>
            </div>
            <button onClick={() => setSpeechError(null)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Log Success Notice Banner */}
        {logSuccessNotice && (
          <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 rounded-xl text-xs font-bold text-emerald-300 flex items-center gap-2 shadow-md animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{logSuccessNotice}</span>
          </div>
        )}

        {/* Preset Sample Commands for Quick 1-Click Testing */}
        <div className="pt-2 border-t border-slate-800/80 space-y-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Try Sample Natural Language Commands (Click to Test):
          </span>
          <div className="flex flex-wrap gap-2">
            {[
              'Ate a grilled chicken salad with 420 calories for lunch',
              'Drank 2 big glasses of water (500ml)',
              'Went for a 35 minute morning run and burned 280 calories',
              'Had an iced espresso coffee with 120mg caffeine',
              'Ate avocado toast and eggs for breakfast with 380 kcal and drank 300ml water',
            ].map((cmd, idx) => (
              <button
                key={idx}
                onClick={() => handleApplyPreset(cmd)}
                className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-lg text-[11px] font-sans text-left transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3 h-3 text-cyan-400 shrink-0" />
                <span>"{cmd}"</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Parsed Metrics Preview Card & Log Confirmation */}
      {parsedItems.length > 0 && (
        <div className="p-5 bg-slate-950 rounded-2xl border-2 border-cyan-500/50 shadow-2xl space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-400 block">
                Extracted Voice Metrics ({parsedItems.length} items detected)
              </span>
              <h3 className="text-sm font-bold text-white mt-0.5">
                Review Parsed Items Before Confirming Log
              </h3>
            </div>

            <button
              onClick={handleConfirmLogAll}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm & Log to Dashboard</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {parsedItems.map((item) => (
              <div
                key={item.id}
                className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 relative space-y-2 flex flex-col justify-between"
              >
                <button
                  onClick={() => removeItem(item.id)}
                  className="absolute top-2 right-2 p-1 text-slate-500 hover:text-rose-400 transition-colors"
                  title="Remove item"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    {item.category === 'WATER' && (
                      <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400">
                        <Droplets className="w-4 h-4" />
                      </div>
                    )}
                    {item.category === 'MEAL' && (
                      <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                        <Utensils className="w-4 h-4" />
                      </div>
                    )}
                    {item.category === 'ACTIVITY' && (
                      <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                        <Flame className="w-4 h-4" />
                      </div>
                    )}
                    {item.category === 'CAFFEINE' && (
                      <div className="p-1.5 rounded-lg bg-orange-500/20 text-orange-400">
                        <Coffee className="w-4 h-4" />
                      </div>
                    )}

                    <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                      {item.category}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white truncate pr-5">{item.title}</h4>
                  <p className="text-xs font-mono font-extrabold text-cyan-300 mt-1">
                    {item.quantityStr}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-500 truncate">
                  Source: "{item.rawText}"
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
