/**
 * Composable for theme management (dark/light mode).
 * 
 * @validates Requirements 8.2, 8.3
 */

import { ref, watch, type Ref } from 'vue';

export interface UseTheme {
    isDark: Ref<boolean>;
    toggle: () => void;
    setTheme: (dark: boolean) => void;
}

const STORAGE_KEY = 'theme';
const isDark = ref(false);

// Initialize theme from localStorage or system preference
function initializeTheme(): void {
    if (typeof window === 'undefined') return;
    
    const savedTheme = localStorage.getItem(STORAGE_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    isDark.value = savedTheme === 'dark' || (!savedTheme && prefersDark);
    applyTheme(isDark.value);
}

function applyTheme(dark: boolean): void {
    if (typeof document === 'undefined') return;
    
    if (dark) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
}

function persistTheme(dark: boolean): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light');
}

// Initialize on module load
initializeTheme();

export function useTheme(): UseTheme {
    function toggle(): void {
        isDark.value = !isDark.value;
    }

    function setTheme(dark: boolean): void {
        isDark.value = dark;
    }

    // Watch for changes and apply/persist
    watch(isDark, (newValue) => {
        applyTheme(newValue);
        persistTheme(newValue);
    });

    return {
        isDark,
        toggle,
        setTheme,
    };
}

export { isDark };
