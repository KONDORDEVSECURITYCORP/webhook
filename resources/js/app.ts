import { createApp } from 'vue';
import App from './App.vue';
import '../css/app.css';

// Initialize theme from localStorage before app mounts
const initializeTheme = (): void => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
};

initializeTheme();

const app = createApp(App);

app.mount('#app');
