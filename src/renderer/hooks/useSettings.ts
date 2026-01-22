import { useState, useEffect, useCallback } from 'react';

interface Settings {
  apiKey: string;
  voiceEnabled: boolean;
  characterName: string;
  alwaysOnTop: boolean;
  opacity: number;
  autoLaunch: boolean;
  theme: 'light' | 'dark' | 'auto';
  language: string;
  ttsVoice: string;
}

const defaultSettings: Settings = {
  apiKey: '',
  voiceEnabled: true,
  characterName: 'OVO',
  alwaysOnTop: true,
  opacity: 1,
  autoLaunch: false,
  theme: 'dark',
  language: 'zh-CN',
  ttsVoice: 'zh-CN-XiaoxiaoNeural',
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  // 加载设置
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const stored = await window.electronAPI?.store.getAll();
        if (stored) {
          setSettings({
            ...defaultSettings,
            ...stored,
          } as Settings);
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  // 更新单个设置
  const updateSetting = useCallback(async <K extends keyof Settings>(
    key: K,
    value: Settings[K]
  ) => {
    try {
      await window.electronAPI?.store.set(key, value);
      setSettings((prev) => ({
        ...prev,
        [key]: value,
      }));
    } catch (error) {
      console.error(`Failed to update setting ${key}:`, error);
    }
  }, []);

  // 批量更新设置
  const updateSettings = useCallback(async (updates: Partial<Settings>) => {
    try {
      for (const [key, value] of Object.entries(updates)) {
        await window.electronAPI?.store.set(key, value);
      }
      setSettings((prev) => ({
        ...prev,
        ...updates,
      }));
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  }, []);

  // 重置设置
  const resetSettings = useCallback(async () => {
    try {
      for (const [key, value] of Object.entries(defaultSettings)) {
        await window.electronAPI?.store.set(key, value);
      }
      setSettings(defaultSettings);
    } catch (error) {
      console.error('Failed to reset settings:', error);
    }
  }, []);

  return {
    settings,
    isLoading,
    updateSetting,
    updateSettings,
    resetSettings,
  };
}
