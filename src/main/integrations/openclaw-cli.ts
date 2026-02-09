import { spawn, ChildProcess, exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class OpenClawCLI {
  private gatewayProcess: ChildProcess | null = null;

  /**
   * Check if openclaw CLI is installed
   */
  async checkInstalled(): Promise<boolean> {
    try {
      const { stdout } = await execAsync('openclaw --version');
      console.log('OpenClaw CLI found:', stdout.trim());
      return true;
    } catch (error) {
      console.error('OpenClaw CLI not found:', error);
      return false;
    }
  }

  /**
   * Start OpenClaw gateway service
   */
  async startGateway(port: number = 18789): Promise<void> {
    if (this.gatewayProcess) {
      console.log('Gateway already running');
      return;
    }

    return new Promise((resolve, reject) => {
      this.gatewayProcess = spawn('openclaw', ['gateway', '--port', port.toString()], {
        stdio: 'pipe',
        shell: true,
      });

      this.gatewayProcess.stdout?.on('data', (data) => {
        console.log('[OpenClaw Gateway]', data.toString());
      });

      this.gatewayProcess.stderr?.on('data', (data) => {
        console.error('[OpenClaw Gateway Error]', data.toString());
      });

      this.gatewayProcess.on('error', (error) => {
        console.error('Failed to start gateway:', error);
        this.gatewayProcess = null;
        reject(error);
      });

      this.gatewayProcess.on('exit', (code) => {
        console.log('Gateway exited with code:', code);
        this.gatewayProcess = null;
      });

      // Give it a moment to start
      setTimeout(() => resolve(), 2000);
    });
  }

  /**
   * Stop OpenClaw gateway service
   */
  async stopGateway(): Promise<void> {
    if (!this.gatewayProcess) {
      return;
    }

    return new Promise((resolve) => {
      if (this.gatewayProcess) {
        this.gatewayProcess.once('exit', () => {
          this.gatewayProcess = null;
          resolve();
        });
        this.gatewayProcess.kill();
      } else {
        resolve();
      }
    });
  }

  /**
   * Execute arbitrary OpenClaw CLI command
   */
  async execCommand(command: string, args: string[] = []): Promise<string> {
    const fullCommand = `openclaw ${command} ${args.join(' ')}`;
    console.log('Executing:', fullCommand);

    try {
      const { stdout, stderr } = await execAsync(fullCommand);
      if (stderr) {
        console.error('Command stderr:', stderr);
      }
      return stdout;
    } catch (error: any) {
      console.error('Command failed:', error);
      throw new Error(`OpenClaw command failed: ${error.message}`);
    }
  }

  /**
   * Check if gateway is running
   */
  isGatewayRunning(): boolean {
    return this.gatewayProcess !== null && !this.gatewayProcess.killed;
  }
}

// Singleton instance
export const openclawCLI = new OpenClawCLI();
