import { useState, useEffect, useCallback } from 'react';

interface AudioDevice {
  deviceId: string;
  label: string;
}

export function useMicrophone() {
  const [hasPermission, setHasPermission] = useState(false);
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);
  const [audioDevices, setAudioDevices] = useState<AudioDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [microphoneStatus, setMicrophoneStatus] = useState<'connected' | 'disconnected'>('disconnected');
  const [error, setError] = useState<string>('');

  const loadAudioDevices = useCallback(async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioInputDevices = devices
        .filter(device => device.kind === 'audioinput')
        .map(device => ({
          deviceId: device.deviceId,
          label: device.label || `Microphone ${device.deviceId.slice(0, 8)}`
        }));
      
      setAudioDevices(audioInputDevices);
      
      if (audioInputDevices.length > 0 && !selectedDeviceId) {
        setSelectedDeviceId(audioInputDevices[0].deviceId);
      }
    } catch (error) {
      console.error('Failed to enumerate devices:', error);
      setError('Failed to load audio devices');
    }
  }, [selectedDeviceId]);

  const requestPermission = useCallback(async () => {
    setIsRequestingPermission(true);
    setError('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        } 
      });
      
      // Test if we can access the stream
      stream.getTracks().forEach(track => track.stop());
      
      setHasPermission(true);
      setMicrophoneStatus('connected');
      await loadAudioDevices();
    } catch (error) {
      console.error('Microphone access denied:', error);
      
      if (error instanceof Error) {
        if (error.name === 'NotAllowedError') {
          setError('Microphone access denied. Please allow microphone access in your browser settings.');
        } else if (error.name === 'NotFoundError') {
          setError('No microphone found. Please connect a microphone and try again.');
        } else if (error.name === 'NotReadableError') {
          setError('Microphone is already in use by another application.');
        } else {
          setError(`Microphone error: ${error.message}`);
        }
      } else {
        setError('Failed to access microphone');
      }
      
      setHasPermission(false);
      setMicrophoneStatus('disconnected');
      throw error;
    } finally {
      setIsRequestingPermission(false);
    }
  }, [loadAudioDevices]);

  // Check initial permissions
  useEffect(() => {
    const checkPermissions = async () => {
      try {
        const permissionStatus = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        if (permissionStatus.state === 'granted') {
          setHasPermission(true);
          setMicrophoneStatus('connected');
          await loadAudioDevices();
        }
      } catch (error) {
        // Permission API not supported or failed
        console.log('Permission API not supported');
      }
    };

    checkPermissions();
  }, [loadAudioDevices]);

  return {
    hasPermission,
    isRequestingPermission,
    requestPermission,
    audioDevices,
    selectedDeviceId,
    setSelectedDeviceId,
    microphoneStatus,
    error
  };
}
