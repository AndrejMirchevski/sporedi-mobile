import { StyleSheet, View } from 'react-native';

import { useCompareExport, type CompareExportSelection } from '@/features/export/useCompareExport';
import { ExportButton } from '@/ui/ExportButton';

type Props = {
  /** The compared offers: all deposits or all loans. */
  selection: CompareExportSelection;
};

/** "Извези" under the compare table: PDF or CSV with one row per compared offer. */
export function CompareExportButton({ selection }: Props) {
  const exporter = useCompareExport(selection);
  return (
    <View style={styles.container}>
      <ExportButton loading={exporter.exporting} onExport={exporter.run} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'flex-end' },
});
