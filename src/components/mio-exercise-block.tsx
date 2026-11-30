import { Pre } from 'fumadocs-ui/components/codeblock';
import { MioExercise } from '@/components/mio-exercise';
import { exercisePreviews } from 'virtual:mio-code-previews';

export function MioExerciseBlock({ exerciseId }: { exerciseId: string }) {
  const preview = exercisePreviews[exerciseId];
  if (!preview) throw new Error(`Unknown tutorial exercise: ${exerciseId}`);
  const starter = <Pre {...preview.preProps} dangerouslySetInnerHTML={{ __html: preview.html }} />;
  return <MioExercise exerciseId={exerciseId} highlightedStarter={starter} />;
}
