import { useCallback, useState } from 'react';
import { Alert, Platform, ToastAndroid } from 'react-native';
import * as Sharing from 'expo-sharing';

import { useLanguage, useStrings } from '@/i18n/LanguageProvider';

import { createExportFile, saveToFolder, type ExportRequest } from './exportFile';

/**
 * Makes the PDF or CSV, then opens the share sheet or, for "save" on Android, saves it to a folder the
 * user picks. iPhones have no folder picker for apps: "save" opens the share sheet too ("Save to Files").
 * `exporting` is true meanwhile; a failure shows a friendly message instead of throwing.
 */
export function useExportRunner() {
  const t = useStrings();
  const { language } = useLanguage();
  const [exporting, setExporting] = useState(false);

  const run = useCallback(
    async (request: ExportRequest) => {
      if (exporting) return;
      setExporting(true);
      try {
        const saving = request.action === 'save' && Platform.OS === 'android';
        if (!saving && !(await Sharing.isAvailableAsync())) {
          Alert.alert(t.exportData.sharingUnavailable);
          return;
        }
        const file = await createExportFile(request, language);
        if (saving) {
          if (await saveToFolder(file)) ToastAndroid.show(t.exportData.saved, ToastAndroid.SHORT);
          return;
        }
        await Sharing.shareAsync(file.uri, { mimeType: file.mimeType, UTI: file.uti, dialogTitle: t.exportData.share });
      } catch (error) {
        if (__DEV__) console.warn('Export failed', error);
        Alert.alert(t.exportData.failed);
      } finally {
        setExporting(false);
      }
    },
    [exporting, language, t],
  );

  return { exporting, run };
}
