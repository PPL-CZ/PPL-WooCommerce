import { useEffect, useState } from "react";
import { UseFormClearErrors, UseFormGetValues, UseFormSetError, UseFormSetValue } from "react-hook-form";
import { useRefreshBatch } from "../../../../queries/useBatchQueries";
import { ResponseErrorException } from "../../../../queries/types";
import { CreteLabelShipmentItems } from "../types";
import createLabels from "../createLabels";
import prepareShipments from "../prepareShipments";
import refreshLabels from "../refreshLabels";

interface UseLabelCreationProcessProps {
  batchId: string;
  printState: string;
  getValues: UseFormGetValues<CreteLabelShipmentItems>;
  setError: UseFormSetError<CreteLabelShipmentItems>;
  setValue: UseFormSetValue<CreteLabelShipmentItems>;
  clearErrors: UseFormClearErrors<CreteLabelShipmentItems>;
  onRefresh?: (orderIds: number[]) => void;
}

export const useLabelCreationProcess = ({
  batchId,
  printState,
  getValues,
  setError,
  setValue,
  clearErrors,
  onRefresh,
}: UseLabelCreationProcessProps) => {
  const [step, setStep] = useState(-1);
  const [create, setCreate] = useState(false);
  const [locked, setLocked] = useState(false);
  const [url, setUrl] = useState<URL | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [unlockable, setUnlockable] = useState(false);
  const [message, setMessage] = useState("");

  const refreshBatch = useRefreshBatch(batchId);

  useEffect(() => {
    if (create || locked) {
      const controller = new AbortController();
      let values = getValues("items");

      clearErrors();
      setErrorMessage("");
      setUnlockable(false);

      (async () => {
        if (create) {
          setStep(1);
          setMessage("Probíhá validace zásilek");
          let prepared = values.map(shipment => ({
            orderId: shipment.shipment.orderId,
            shipmentId: shipment.shipment.id,
          }));

          try {
            if (await prepareShipments(batchId, prepared, controller, setError, setValue)) {
              onRefresh?.(prepared.map(x => x?.orderId || 0).filter(x => !!x));
            } else {
              setCreate(false);
              setErrorMessage("Při validaci zásilek došlo k chybě");
              setMessage("");
              return;
            }
          } catch (e) {
            setErrorMessage(e instanceof Error && e.message ? e.message : "Neočekávaný problém");
            setUnlockable(e instanceof ResponseErrorException && e.unlockable);
            setMessage("");
            setCreate(false);
            setLocked(false);
            try {
              await refreshBatch();
            } catch (e) {}
            return;
          }

          setStep(2);
          values = getValues("items");
          setMessage("Probíhá příprava etiket");
          try {
            await createLabels(
              batchId,
              values.map(x => x.shipment.id!),
              printState,
              controller,
              setError,
              setValue
            );

          } catch (e) {
            onRefresh?.(values.map(x => x?.shipment?.orderId || 0).filter(x => !!x));

              await new Promise<void>((res)=> {
                setTimeout(async ()=> {
                  try {
                    await refreshBatch();
                  }
                  catch (e)
                  {
                  }
                  res();
                }, 1000);
              })

            setErrorMessage(`Při vytváření zásilek došlo k chybě\n${e}`);
            setMessage("");
            setCreate(false);
            setLocked(false);
            return;
          }
        }

        if (create || locked) {
          setStep(3);
          setMessage("Čekáme na vytvoření etiket");
          try {
            let lastUrl:URL|null = null;
            while (true) {
              const url = await refreshLabels(
                  batchId,
                  values.map(x => x.shipment.id!),
                  printState,
                  controller,
                  setValue
              );
              if (url && lastUrl !== url[0]) {
                await refreshBatch();
                lastUrl = url[0];
              }
              setMessage("");
              if (url) {
                setUrl(url[0]);
                if (url[1] && url[1]?.shipments?.every(x => x.packages?.every(x => x.shipmentNumber || x.importError)))
                {
                  break;
                }
              } else {
                setErrorMessage("Při získávání skupinového tisku došlo k chybě");
                break;
              }
            }
            onRefresh?.(values.map(x => x?.shipment.orderId || 0).filter(x => !!x));
          } catch (e) {
            if (e instanceof ResponseErrorException && e.unlockable) {
              // locked zůstává, jinak by se čekání na etikety spustilo znovu
              setErrorMessage(e.message);
              setUnlockable(true);
              setMessage("");
              setStep(-1);
              setCreate(false);
              return;
            }
            onRefresh?.(values.map(x => x?.shipment.orderId || 0).filter(x => !!x));
            setErrorMessage("Při získávání skupinového tisku došlo k chybě");
            setMessage("");
          }
          setCreate(false);
          setLocked(false);
        }
      })();
    }
  }, [create, locked]);

  return {
    step,
    create,
    locked,
    url,
    errorMessage,
    unlockable,
    onUnlocked: () => {
      setErrorMessage("");
      setUnlockable(false);
      setStep(-1);
      setLocked(false);
    },
    message,
    setCreate,
    setLocked,
  };
};
