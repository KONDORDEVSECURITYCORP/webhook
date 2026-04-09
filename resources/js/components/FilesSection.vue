<script setup lang="ts">
/**
 * FilesSection Component
 * 
 * Displays metadata for uploaded files including name, MIME type, and size.
 * 
 * @validates Requirements 5.6
 */

import { computed } from 'vue';
import type { FileMetadata } from '../types';
import CollapsibleSection from './CollapsibleSection.vue';
import CopyButton from './CopyButton.vue';

interface Props {
    /** Array of file metadata to display */
    files: FileMetadata[];
}

const props = defineProps<Props>();

/** Format file size for display */
function formatSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Get icon for file type based on MIME type */
function getFileIcon(mimeType: string): string {
    if (mimeType.startsWith('image/')) return '🖼️';
    if (mimeType.startsWith('video/')) return '🎬';
    if (mimeType.startsWith('audio/')) return '🎵';
    if (mimeType.includes('pdf')) return '📄';
    if (mimeType.includes('zip') || mimeType.includes('compressed')) return '📦';
    if (mimeType.includes('text/')) return '📝';
    if (mimeType.includes('json')) return '{ }';
    if (mimeType.includes('xml')) return '📋';
    return '📎';
}

/** Calculate total size of all files */
const totalSize = computed(() => {
    const total = props.files.reduce((sum, file) => sum + file.size, 0);
    return formatSize(total);
});

/** Format all files info for copying */
function formatFilesForCopy(): string {
    return props.files
        .map(f => `${f.originalName} (${f.mimeType}, ${formatSize(f.size)})`)
        .join('\n');
}
</script>

<template>
    <CollapsibleSection
        title="Files"
        :count="files.length"
    >
        <div class="p-4">
            <!-- Header with total size and copy button -->
            <div class="flex items-center justify-between mb-3">
                <span class="text-sm text-gray-500 dark:text-gray-400">
                    Total size: {{ totalSize }}
                </span>
                <CopyButton
                    :text="formatFilesForCopy()"
                    label="Copy file info"
                    size="sm"
                />
            </div>
            
            <!-- Files list -->
            <div class="space-y-2">
                <div
                    v-for="(file, index) in files"
                    :key="`${file.name}-${index}`"
                    class="flex items-center p-3 rounded-lg bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-700"
                >
                    <!-- File icon -->
                    <span class="text-2xl mr-3" aria-hidden="true">
                        {{ getFileIcon(file.mimeType) }}
                    </span>
                    
                    <!-- File info -->
                    <div class="flex-1 min-w-0">
                        <p class="font-medium text-gray-900 dark:text-white truncate" :title="file.originalName">
                            {{ file.originalName }}
                        </p>
                        <div class="flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                            <span class="font-mono">{{ file.mimeType }}</span>
                            <span>•</span>
                            <span>{{ formatSize(file.size) }}</span>
                            <span v-if="file.extension">•</span>
                            <span v-if="file.extension" class="uppercase">.{{ file.extension }}</span>
                        </div>
                    </div>
                    
                    <!-- Copy filename button -->
                    <CopyButton
                        :text="file.originalName"
                        size="sm"
                    />
                </div>
            </div>
        </div>
    </CollapsibleSection>
</template>
