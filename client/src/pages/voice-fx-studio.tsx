import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import RangeSlider from "@/components/ui/range-slider";
import VoiceModelManager from "@/components/ui/voice-model-manager";
import { useMicrophone } from "@/hooks/use-microphone";
import { useAudioContext } from "@/hooks/use-audio-context";
import { useAudioEffects } from "@/hooks/use-audio-effects";
import { useAudioVisualization } from "@/hooks/use-audio-visualization";
import { 
  Mic, 
  MicOff, 
  Settings, 
  BarChart3, 
  Sliders, 
  Play, 
  Square, 
  Headphones, 
  Volume2, 
  Power, 
  Info,
  AlertTriangle,
  RotateCcw,
  X,
  Music,
  ChevronsUp,
  Bot,
  Gauge,
  Filter,
  Mic2
} from "lucide-react";

type EffectType = 'none' | 'pitch' | 'reverb' | 'robot' | 'speed' | 'filter' | 'voice-model';

interface VoiceModel {
  id: string;
  name: string;
  url: string;
  isActive: boolean;
  dateAdded: Date;
}

interface EffectParams {
  intensity: number;
  rate: number;
  mix: number;
  frequency?: number;
  depth?: number;
}

export default function VoiceFXStudio() {
  const [selectedEffect, setSelectedEffect] = useState<EffectType>('none');
  const [effectParams, setEffectParams] = useState<EffectParams>({
    intensity: 65,
    rate: 40,
    mix: 75,
    frequency: 1000,
    depth: 50
  });
  const [masterVolume, setMasterVolume] = useState(80);
  const [bypassAll, setBypassAll] = useState(false);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [audioQuality, setAudioQuality] = useState('48000');
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedVoiceModel, setSelectedVoiceModel] = useState<VoiceModel | null>(null);

  const { 
    hasPermission, 
    isRequestingPermission, 
    requestPermission, 
    audioDevices, 
    selectedDeviceId, 
    setSelectedDeviceId,
    microphoneStatus,
    error: micError
  } = useMicrophone();

  const { audioContext, isProcessing, startProcessing, stopProcessing, connectEffectChain } = useAudioContext();
  
  const { 
    applyEffect, 
    latency, 
    inputLevel, 
    outputLevel 
  } = useAudioEffects(audioContext, selectedEffect, effectParams, masterVolume, bypassAll, connectEffectChain);

  const { 
    canvasRef, 
    inputBars, 
    outputBars 
  } = useAudioVisualization(audioContext, inputLevel, outputLevel);

  useEffect(() => {
    if (micError) {
      setErrorMessage(micError);
      setShowError(true);
    }
  }, [micError]);

  const handleRequestMicrophone = async () => {
    try {
      await requestPermission();
      setShowError(false);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to access microphone');
      setShowError(true);
    }
  };

  const handleToggleProcessing = async () => {
    if (isProcessing) {
      stopProcessing();
    } else {
      if (!hasPermission) {
        await handleRequestMicrophone();
        return;
      }
      try {
        await startProcessing(selectedDeviceId);
        setShowError(false);
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : 'Failed to start audio processing');
        setShowError(true);
      }
    }
  };

  const handleEffectSelect = (effect: EffectType) => {
    setSelectedEffect(effect);
    // Reset parameters when switching effects
    if (effect === 'pitch') {
      setEffectParams({ intensity: 50, rate: 1, mix: 100 });
    } else if (effect === 'reverb') {
      setEffectParams({ intensity: 30, rate: 2, mix: 40 });
    } else if (effect === 'robot') {
      setEffectParams({ intensity: 65, rate: 40, mix: 75 });
    } else if (effect === 'speed') {
      setEffectParams({ intensity: 100, rate: 1, mix: 100 });
    } else if (effect === 'filter') {
      setEffectParams({ intensity: 50, rate: 1000, mix: 70, frequency: 1000 });
    } else if (effect === 'voice-model') {
      setEffectParams({ intensity: 80, rate: 50, mix: 90 });
    }
  };

  const handleParamChange = (param: keyof EffectParams, value: number) => {
    setEffectParams(prev => ({ ...prev, [param]: value }));
  };

  const dismissError = () => {
    setShowError(false);
    setErrorMessage('');
  };

  const getEffectIcon = (effect: EffectType) => {
    const iconMap = {
      'none': X,
      'pitch': Music,
      'reverb': ChevronsUp,
      'robot': Bot,
      'speed': Gauge,
      'filter': Filter,
      'voice-model': Mic2
    };
    return iconMap[effect];
  };

  const getStatusMessage = () => {
    if (!hasPermission) {
      return "Microphone access required. Click 'Request Microphone Access' to begin.";
    }
    if (isProcessing) {
      const effectName = selectedEffect === 'none' ? 'no effects' : 
                        selectedEffect === 'voice-model' && selectedVoiceModel ? 
                        `${selectedVoiceModel.name} voice model` : 
                        selectedEffect + ' effect';
      return `Processing audio with ${effectName}. Latency: ${latency}ms`;
    }
    return "Ready to process audio. Click 'START PROCESSING' to begin.";
  };

  const getStatusIcon = () => {
    if (showError) return AlertTriangle;
    if (!hasPermission) return Info;
    if (isProcessing) return Play;
    return Info;
  };

  const StatusIcon = getStatusIcon();

  return (
    <div className="min-h-screen bg-light-bg">
      {/* Header */}
      <header className="bg-primary text-white shadow-lg">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Mic className="h-8 w-8 text-secondary" />
              <h1 className="text-2xl font-bold">VoiceFX Studio</h1>
              <Badge variant="secondary" className="bg-secondary text-white">BETA</Badge>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${microphoneStatus === 'connected' ? 'bg-success' : 'bg-accent'}`} />
                <span className="text-sm">
                  Microphone {microphoneStatus === 'connected' ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              <div className="text-sm">
                Latency: <span className="text-secondary font-mono">{latency}ms</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Microphone Setup */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <Settings className="text-secondary mr-2" />
              Audio Setup
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Microphone Device</label>
                <Select value={selectedDeviceId} onValueChange={setSelectedDeviceId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select microphone" />
                  </SelectTrigger>
                  <SelectContent>
                    {audioDevices.map((device) => (
                      <SelectItem key={device.deviceId} value={device.deviceId}>
                        {device.label || `Microphone ${device.deviceId.slice(0, 8)}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Audio Quality</label>
                <Select value={audioQuality} onValueChange={setAudioQuality}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="44100">44.1 kHz / 16-bit</SelectItem>
                    <SelectItem value="48000">48 kHz / 16-bit</SelectItem>
                    <SelectItem value="96000">96 kHz / 24-bit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="mt-6 flex items-center justify-center">
              <Button 
                onClick={handleRequestMicrophone}
                disabled={hasPermission || isRequestingPermission}
                className="bg-success hover:bg-success/90 text-white px-8 py-3 text-lg font-semibold"
              >
                <Mic className="mr-2 h-5 w-5" />
                {hasPermission ? 'Microphone Access Granted' : 
                 isRequestingPermission ? 'Requesting Access...' : 
                 'Request Microphone Access'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Audio Visualization */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <BarChart3 className="text-secondary mr-2" />
              Audio Visualization
            </h2>
            
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Input Level Meter */}
              <div>
                <h3 className="text-sm font-medium mb-3">Input Level</h3>
                <div className="bg-gray-200 rounded-lg p-4">
                  <div className="flex items-end justify-center space-x-1 h-24">
                    {inputBars.map((height, index) => (
                      <div 
                        key={index}
                        className={`w-2 rounded-sm transition-all duration-75 ${
                          height > 18 ? 'bg-warning' : 'bg-success'
                        }`}
                        style={{ height: `${Math.max(4, height)}px` }}
                      />
                    ))}
                  </div>
                  <div className="text-center mt-2 text-sm text-gray-600">
                    {inputLevel > 0 ? `${inputLevel.toFixed(0)} dB` : '--'}
                  </div>
                </div>
              </div>

              {/* Waveform Display */}
              <div>
                <h3 className="text-sm font-medium mb-3">Waveform</h3>
                <div className="bg-primary rounded-lg p-4">
                  <canvas 
                    ref={canvasRef}
                    width={300} 
                    height={96} 
                    className="w-full h-24"
                  />
                </div>
              </div>

              {/* Output Level Meter */}
              <div>
                <h3 className="text-sm font-medium mb-3">Output Level</h3>
                <div className="bg-gray-200 rounded-lg p-4">
                  <div className="flex items-end justify-center space-x-1 h-24">
                    {outputBars.map((height, index) => (
                      <div 
                        key={index}
                        className={`w-2 rounded-sm transition-all duration-75 ${
                          height > 18 ? 'bg-warning' : 'bg-secondary'
                        }`}
                        style={{ height: `${Math.max(4, height)}px` }}
                      />
                    ))}
                  </div>
                  <div className="text-center mt-2 text-sm text-gray-600">
                    {outputLevel > 0 ? `${outputLevel.toFixed(0)} dB` : '--'}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Effects Control Panel */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center">
              <Sliders className="text-secondary mr-2" />
              Voice Effects Control
            </h2>

            {/* Effect Selection */}
            <div className="mb-8">
              <label className="block text-sm font-medium mb-3">Select Effect</label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3">
                {[
                  { type: 'none' as const, label: 'None', icon: X },
                  { type: 'pitch' as const, label: 'Pitch Shift', icon: Music },
                  { type: 'reverb' as const, label: 'Reverb', icon: ChevronsUp },
                  { type: 'robot' as const, label: 'Robot', icon: Bot },
                  { type: 'speed' as const, label: 'Speed', icon: Gauge },
                  { type: 'filter' as const, label: 'Filter', icon: Filter },
                  { type: 'voice-model' as const, label: 'Voice Model', icon: Mic2 }
                ].map(({ type, label, icon: Icon }) => (
                  <Button
                    key={type}
                    variant={selectedEffect === type ? "default" : "outline"}
                    onClick={() => handleEffectSelect(type)}
                    className={`effect-btn h-auto py-3 flex-col space-y-1 ${
                      selectedEffect === type ? 'selected' : ''
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-xs">{label}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Effect Parameters */}
            {selectedEffect !== 'none' && selectedEffect !== 'voice-model' && (
              <div className="space-y-6">
                <Separator />
                <div>
                  <label className="block text-sm font-medium mb-3">
                    {selectedEffect === 'pitch' ? 'Pitch Amount' :
                     selectedEffect === 'reverb' ? 'Room Size' :
                     selectedEffect === 'robot' ? 'Robot Intensity' :
                     selectedEffect === 'speed' ? 'Speed Factor' :
                     'Filter Cutoff'}
                  </label>
                  <RangeSlider
                    value={effectParams.intensity}
                    onChange={(value) => handleParamChange('intensity', value)}
                    min={0}
                    max={100}
                    step={1}
                    formatValue={(value) => 
                      selectedEffect === 'pitch' ? `${(value - 50) > 0 ? '+' : ''}${value - 50}%` :
                      selectedEffect === 'speed' ? `${(value / 50).toFixed(1)}x` :
                      `${value}%`
                    }
                    leftLabel={
                      selectedEffect === 'pitch' ? 'Low' :
                      selectedEffect === 'reverb' ? 'Small' :
                      selectedEffect === 'robot' ? 'Light' :
                      selectedEffect === 'speed' ? 'Slow' :
                      'Low'
                    }
                    rightLabel={
                      selectedEffect === 'pitch' ? 'High' :
                      selectedEffect === 'reverb' ? 'Large' :
                      selectedEffect === 'robot' ? 'Heavy' :
                      selectedEffect === 'speed' ? 'Fast' :
                      'High'
                    }
                  />
                </div>

                {(selectedEffect === 'reverb' || selectedEffect === 'robot') && (
                  <div>
                    <label className="block text-sm font-medium mb-3">
                      {selectedEffect === 'reverb' ? 'Decay Time' : 'Modulation Rate'}
                    </label>
                    <RangeSlider
                      value={effectParams.rate}
                      onChange={(value) => handleParamChange('rate', value)}
                      min={0}
                      max={100}
                      step={1}
                      formatValue={(value) => 
                        selectedEffect === 'reverb' ? `${(value / 10).toFixed(1)}s` :
                        `${(value / 5).toFixed(1)}Hz`
                      }
                      leftLabel={selectedEffect === 'reverb' ? 'Short' : 'Slow'}
                      rightLabel={selectedEffect === 'reverb' ? 'Long' : 'Fast'}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-3">Mix Level</label>
                  <RangeSlider
                    value={effectParams.mix}
                    onChange={(value) => handleParamChange('mix', value)}
                    min={0}
                    max={100}
                    step={1}
                    formatValue={(value) => `${value}%`}
                    leftLabel="Dry"
                    rightLabel="Wet"
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transport Controls */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row items-center justify-between space-y-6 lg:space-y-0">
              
              {/* Main Transport Controls */}
              <div className="flex items-center space-x-4">
                <Button
                  onClick={handleToggleProcessing}
                  disabled={!hasPermission && !isProcessing}
                  size="lg"
                  className={`px-12 py-4 text-lg font-bold transition-all duration-200 ${
                    isProcessing 
                      ? 'bg-gray-600 hover:bg-gray-700 text-white' 
                      : 'bg-accent hover:bg-accent/90 text-white recording-pulse'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <Square className="mr-2 h-5 w-5" />
                      STOP PROCESSING
                    </>
                  ) : (
                    <>
                      <Mic className="mr-2 h-5 w-5" />
                      START PROCESSING
                    </>
                  )}
                </Button>
                
                <Button
                  onClick={() => setIsMonitoring(!isMonitoring)}
                  variant={isMonitoring ? "default" : "outline"}
                  size="lg"
                  className="px-6 py-4 font-medium"
                >
                  <Headphones className="mr-2 h-4 w-4" />
                  {isMonitoring ? 'Monitoring' : 'Monitor'}
                </Button>
              </div>

              {/* Global Controls */}
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-3">
                  <Volume2 className="h-4 w-4 text-gray-600" />
                  <RangeSlider
                    value={masterVolume}
                    onChange={setMasterVolume}
                    min={0}
                    max={100}
                    step={1}
                    formatValue={(value) => value.toString()}
                    className="w-24"
                    hideLabels
                  />
                </div>

                <Button
                  onClick={() => setBypassAll(!bypassAll)}
                  variant={bypassAll ? "default" : "outline"}
                  className={bypassAll ? "bg-warning hover:bg-warning/90 text-white" : ""}
                >
                  <Power className="mr-2 h-4 w-4" />
                  {bypassAll ? 'Bypassed' : 'Bypass'}
                </Button>
              </div>
            </div>

            {/* Processing Status */}
            <div className="mt-6 flex items-center justify-center">
              <Alert className={`max-w-2xl ${showError ? 'border-accent' : 'border-gray-400'}`}>
                <StatusIcon className={`h-4 w-4 ${showError ? 'text-accent' : 'text-gray-500'}`} />
                <AlertDescription className={showError ? 'text-accent' : 'text-gray-600'}>
                  {showError ? errorMessage : getStatusMessage()}
                </AlertDescription>
              </Alert>
            </div>
          </CardContent>
        </Card>

        {/* Voice Model Manager - Only show when voice-model effect is selected */}
        {selectedEffect === 'voice-model' && (
          <VoiceModelManager 
            onSelectModel={setSelectedVoiceModel}
            selectedModel={selectedVoiceModel}
          />
        )}

        {/* Error Handling */}
        {showError && (
          <Card className="border-accent">
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center text-accent">
                <AlertTriangle className="mr-2" />
                Audio System Error
              </h2>
              
              <div className="space-y-4">
                <Alert className="border-accent bg-red-50">
                  <AlertTriangle className="h-4 w-4 text-accent" />
                  <AlertDescription className="text-red-800 font-medium">
                    {errorMessage}
                  </AlertDescription>
                </Alert>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Troubleshooting Steps:</h3>
                  <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                    <li>Ensure your microphone is connected and working</li>
                    <li>Check browser permissions for microphone access</li>
                    <li>Try refreshing the page and granting permissions again</li>
                    <li>Make sure no other applications are using your microphone</li>
                    <li>Check your system audio settings</li>
                  </ul>
                </div>

                <div className="flex space-x-3">
                  <Button onClick={handleRequestMicrophone} className="bg-secondary hover:bg-secondary/90">
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Retry
                  </Button>
                  <Button onClick={dismissError} variant="outline">
                    Dismiss
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-primary text-white py-6 mt-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Mic className="h-5 w-5 text-secondary" />
              <span className="font-semibold">VoiceFX Studio</span>
              <Badge variant="outline" className="text-gray-400 border-gray-400">v1.0.0-beta</Badge>
            </div>
            <div className="flex items-center space-x-6 text-sm">
              <span className="text-gray-300 hover:text-white transition-colors duration-200 cursor-pointer">
                <Info className="inline mr-1 h-3 w-3" />Help
              </span>
              <span className="text-gray-300 hover:text-white transition-colors duration-200 cursor-pointer">
                <Settings className="inline mr-1 h-3 w-3" />Settings
              </span>
              <span className="text-gray-400">Powered by Web Audio API</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
