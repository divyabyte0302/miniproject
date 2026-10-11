import { WearableMeasurement, ConnectedDevice } from '../types';
import { storage } from './storage';

export interface IWearableProvider {
  providerName: string;
  isAvailable(): Promise<boolean>;
  requestPermissions(metrics: string[]): Promise<boolean>;
  fetchLatestTelemetry(deviceId: string): Promise<WearableMeasurement[]>;
  disconnect(deviceId: string): Promise<boolean>;
}

export class MockWearableProvider implements IWearableProvider {
  public providerName = 'MockWearableProvider (Development Simulator)';

  public async isAvailable(): Promise<boolean> {
    return true;
  }

  public async requestPermissions(metrics: string[]): Promise<boolean> {
    // Simulated permission grant
    return metrics.length > 0;
  }

  public async fetchLatestTelemetry(deviceId: string): Promise<WearableMeasurement[]> {
    const now = new Date().toISOString();
    const user = storage.getUser();
    const device = storage.getDevices().find((d) => d.id === deviceId);
    const source = device?.name || 'Wearable Sensor';

    const measurements: WearableMeasurement[] = [];

    if (device?.enabledMetrics.heartRate) {
      measurements.push({
        id: `meas_hr_${Date.now()}`,
        userId: user.uid,
        metric: 'heart_rate',
        value: Math.floor(62 + Math.random() * 8),
        unit: 'bpm',
        source,
        deviceId,
        timestamp: now,
      });
    }

    if (device?.enabledMetrics.restingHeartRate) {
      measurements.push({
        id: `meas_rhr_${Date.now()}`,
        userId: user.uid,
        metric: 'resting_hr',
        value: 64,
        unit: 'bpm',
        source,
        deviceId,
        timestamp: now,
      });
    }

    if (device?.enabledMetrics.steps) {
      measurements.push({
        id: `meas_step_${Date.now()}`,
        userId: user.uid,
        metric: 'steps',
        value: 9450,
        unit: 'steps',
        source,
        deviceId,
        timestamp: now,
      });
    }

    if (device?.enabledMetrics.bloodOxygen) {
      measurements.push({
        id: `meas_spo2_${Date.now()}`,
        userId: user.uid,
        metric: 'blood_oxygen',
        value: 98.4,
        unit: '%',
        source,
        deviceId,
        timestamp: now,
      });
    }

    if (device?.enabledMetrics.bodyTemperature) {
      measurements.push({
        id: `meas_temp_${Date.now()}`,
        userId: user.uid,
        metric: 'body_temp',
        value: 36.6,
        unit: '°C',
        source,
        deviceId,
        timestamp: now,
      });
    }

    return measurements;
  }

  public async disconnect(deviceId: string): Promise<boolean> {
    return true;
  }
}

export class WearableManagerService {
  private provider: IWearableProvider = new MockWearableProvider();

  public getProviderName(): string {
    return this.provider.providerName;
  }

  public async synchronizeAllDevices(): Promise<{ success: boolean; syncedCount: number; timestamp: string }> {
    const devices = storage.getDevices().filter((d) => d.status === 'connected');
    let totalMetrics = 0;

    for (const dev of devices) {
      const telemetry = await this.provider.fetchLatestTelemetry(dev.id);
      totalMetrics += telemetry.length;
      storage.syncDeviceNow(dev.id);
    }

    return {
      success: true,
      syncedCount: totalMetrics,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  }

  public async toggleDevice(deviceId: string): Promise<void> {
    storage.toggleDeviceConnection(deviceId);
  }

  public async toggleMetric(deviceId: string, metric: keyof ConnectedDevice['enabledMetrics']): Promise<void> {
    storage.toggleDeviceMetric(deviceId, metric);
  }
}

export const wearableService = new WearableManagerService();
