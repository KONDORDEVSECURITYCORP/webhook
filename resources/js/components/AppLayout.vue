<script setup lang="ts">
/**
 * AppLayout Component
 * 
 * Main application layout with responsive design:
 * - Desktop (>= 768px): Two-column layout with sidebar and main content area
 * - Mobile (< 768px): Single column layout with navigation
 * 
 * Includes header with app title, connection status indicator, and theme toggle.
 * 
 * @validates Requirements 8.1, 8.4, 8.5
 */

import { ref } from 'vue';
import StatusIndicator from './StatusIndicator.vue';
import ThemeToggle from './ThemeToggle.vue';

// Mobile sidebar state
const isMobileSidebarOpen = ref(false);

function toggleMobileSidebar(): void {
    isMobileSidebarOpen.value = !isMobileSidebarOpen.value;
}

function closeMobileSidebar(): void {
    isMobileSidebarOpen.value = false;
}
</script>

<template>
    <div class="min-h-screen bg-white dark:bg-dark-900 transition-theme">
        <!-- Header -->
        <header class="sticky top-0 z-40 border-b border-gray-200 dark:border-dark-700 bg-white dark:bg-dark-800">
            <div class="px-4 sm:px-6 lg:px-8">
                <div class="flex items-center justify-between h-16">
                    <!-- Left side: Mobile menu button + Logo -->
                    <div class="flex items-center space-x-3">
                        <!-- Mobile menu button -->
                        <button 
                            class="md:hidden btn-ghost p-2 rounded-lg"
                            aria-label="Toggle sidebar"
                            @click="toggleMobileSidebar"
                        >
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path 
                                    v-if="!isMobileSidebarOpen"
                                    stroke-linecap="round" 
                                    stroke-linejoin="round" 
                                    stroke-width="2" 
                                    d="M4 6h16M4 12h16M4 18h16" 
                                />
                                <path 
                                    v-else
                                    stroke-linecap="round" 
                                    stroke-linejoin="round" 
                                    stroke-width="2" 
                                    d="M6 18L18 6M6 6l12 12" 
                                />
                            </svg>
                        </button>

                        <!-- Logo and title -->
                        <div class="flex items-center space-x-3">
                            <div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path 
                                        stroke-linecap="round" 
                                        stroke-linejoin="round" 
                                        stroke-width="2" 
                                        d="M13 10V3L4 14h7v7l9-11h-7z" 
                                    />
                                </svg>
                            </div>
                            <h1 class="text-xl font-semibold text-gray-900 dark:text-white">
                                Webhook Tester
                            </h1>
                        </div>
                    </div>
                    
                    <!-- Right side: Status indicator + Theme toggle -->
                    <div class="flex items-center space-x-4">
                        <StatusIndicator />
                        <ThemeToggle />
                    </div>
                </div>
            </div>
        </header>

        <!-- Main content area -->
        <div class="flex h-[calc(100vh-4rem)]">
            <!-- Mobile sidebar overlay -->
            <div 
                v-if="isMobileSidebarOpen"
                class="fixed inset-0 z-30 bg-black/50 md:hidden"
                @click="closeMobileSidebar"
            ></div>

            <!-- Sidebar -->
            <aside 
                :class="[
                    'fixed md:static inset-y-0 left-0 z-30 w-80 transform transition-transform duration-300 ease-in-out',
                    'bg-white dark:bg-dark-800 border-r border-gray-200 dark:border-dark-700',
                    'md:translate-x-0 md:flex md:flex-col',
                    isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                ]"
                style="top: 4rem; height: calc(100vh - 4rem);"
            >
                <!-- Sidebar header (mobile only) -->
                <div class="md:hidden flex items-center justify-between p-4 border-b border-gray-200 dark:border-dark-700">
                    <span class="font-medium text-gray-900 dark:text-white">Endpoints & Requests</span>
                    <button 
                        class="btn-ghost p-1 rounded"
                        aria-label="Close sidebar"
                        @click="closeMobileSidebar"
                    >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <!-- Sidebar content slot -->
                <div class="flex-1 overflow-y-auto p-4">
                    <slot name="sidebar">
                        <!-- Default sidebar content -->
                        <div class="text-center text-gray-500 dark:text-gray-400 py-8">
                            <p>No endpoints yet</p>
                        </div>
                    </slot>
                </div>
            </aside>

            <!-- Main content -->
            <main class="flex-1 overflow-y-auto">
                <div class="p-4 sm:p-6 lg:p-8">
                    <slot>
                        <!-- Default main content -->
                        <div class="card p-6">
                            <h2 class="text-lg font-medium text-gray-900 dark:text-white mb-4">
                                Welcome to Webhook Tester
                            </h2>
                            <p class="text-gray-600 dark:text-gray-400">
                                Generate unique URLs to capture and inspect HTTP requests in real-time.
                                Select an endpoint from the sidebar or create a new one to get started.
                            </p>
                        </div>
                    </slot>
                </div>
            </main>
        </div>
    </div>
</template>
