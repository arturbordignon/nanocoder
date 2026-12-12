import {homedir} from 'node:os';
import {isAbsolute, join, resolve} from 'node:path';

/**
 * Where Nanocoder keeps its files on each platform. Pure path resolution
 * from the environment and OS, with no other imports, so both config/paths
 * and utils/logging can use it without importing each other.
 *
 * Every directory has an explicit NANOCODER_* override, checked first.
 */

// A relative override is read against the directory Nanocoder started in,
// not the current one: the daemon changes into the project it serves.
const launchDir = process.cwd();

/** An environment variable, or undefined when it is unset or empty. */
function env(name: string): string | undefined {
	return process.env[name] || undefined;
}

/** A NANOCODER_* override, made absolute if it was given as a relative path. */
function override(name: string): string | undefined {
	const dir = env(name);
	return dir && !isAbsolute(dir) ? resolve(launchDir, dir) : dir;
}

/** Sessions, stats, artifacts. */
export function getAppDataPath(): string {
	const dataDir = override('NANOCODER_DATA_DIR');
	if (dataDir) {
		return dataDir;
	}

	// Check XDG_DATA_HOME first (works cross-platform for testing)
	const xdgData = env('XDG_DATA_HOME');
	if (xdgData) {
		return join(xdgData, 'nanocoder');
	}

	// Platform-specific app data directories
	let baseAppDataPath: string;
	switch (process.platform) {
		case 'win32': {
			baseAppDataPath = env('APPDATA') ?? join(homedir(), 'AppData', 'Roaming');
			break;
		}
		case 'darwin': {
			baseAppDataPath = join(homedir(), 'Library', 'Application Support');
			break;
		}
		default: {
			baseAppDataPath = join(homedir(), '.local', 'share');
		}
	}
	return join(baseAppDataPath, 'nanocoder');
}

/** agents.config.json, preferences, personal commands/agents/tools. */
export function getConfigPath(): string {
	const configDir = override('NANOCODER_CONFIG_DIR');
	if (configDir) {
		return configDir;
	}

	// Platform-specific defaults
	let baseConfigPath: string;
	switch (process.platform) {
		case 'win32':
			baseConfigPath = env('APPDATA') ?? join(homedir(), 'AppData', 'Roaming');
			break;
		case 'darwin':
			baseConfigPath = join(homedir(), 'Library', 'Preferences');
			break;
		default:
			baseConfigPath = env('XDG_CONFIG_HOME') ?? join(homedir(), '.config');
	}
	return join(baseConfigPath, 'nanocoder');
}

/**
 * Log files. Follows OS conventions:
 * - macOS: ~/Library/Logs/nanocoder
 * - Linux: ~/.local/state/nanocoder/logs (XDG_STATE_HOME)
 * - Windows: %LOCALAPPDATA%/nanocoder/logs
 */
export function getLogPath(): string {
	const logDir = override('NANOCODER_LOG_DIR');
	if (logDir) {
		return logDir;
	}

	switch (process.platform) {
		case 'win32':
			return join(
				process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'),
				'nanocoder',
				'logs',
			);
		case 'darwin':
			return join(homedir(), 'Library', 'Logs', 'nanocoder');
		default:
			return join(
				process.env.XDG_STATE_HOME || join(homedir(), '.local', 'state'),
				'nanocoder',
				'logs',
			);
	}
}

/**
 * Re-downloadable caches (the models.dev database). XDG_CACHE_HOME wins on
 * every platform when set; otherwise:
 * - macOS: ~/Library/Caches/nanocoder
 * - Linux: ~/.cache/nanocoder
 * - Windows: %LOCALAPPDATA%/nanocoder/cache
 */
export function getCachePath(): string {
	if (process.env.XDG_CACHE_HOME) {
		return join(process.env.XDG_CACHE_HOME, 'nanocoder');
	}

	switch (process.platform) {
		case 'win32':
			return join(
				process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'),
				'nanocoder',
				'cache',
			);
		case 'darwin':
			return join(homedir(), 'Library', 'Caches', 'nanocoder');
		default:
			return join(homedir(), '.cache', 'nanocoder');
	}
}
