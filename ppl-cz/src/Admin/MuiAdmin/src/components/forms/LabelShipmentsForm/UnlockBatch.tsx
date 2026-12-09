import Button from "@mui/material/Button";
import { useUnlockBatch } from "../../../queries/useBatchQueries";

/**
 * Tlačítko pro odemknutí zásilek dávky, která se do PPL neodeslala, aby šly objednat znovu
 */
export const UnlockBatch = ({ batchId, onUnlocked }: { batchId: string; onUnlocked?: () => void }) => {
  const unlockBatch = useUnlockBatch(batchId);

  const unlock = async () => {
    if (
      !window.confirm(
        "Zásilky se do PPL neodeslaly a nemají číslo zásilky. Po odemčení je bude možné objednat znovu. Pokud by v PPL přesto existovaly, vzniknou duplicitní zásilky. Opravdu odemknout?"
      )
    )
      return;

    try {
      await unlockBatch.mutateAsync();
      onUnlocked?.();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Nepodařilo se odemknout zásilky");
    }
  };

  return (
    <Button color="inherit" size="small" variant="outlined" disabled={unlockBatch.isPending} onClick={unlock}>
      Odemknout
    </Button>
  );
};

export default UnlockBatch;
