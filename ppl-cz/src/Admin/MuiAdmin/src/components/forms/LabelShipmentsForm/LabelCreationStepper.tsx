import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import { ReactNode } from "react";

interface LabelCreationStepperProps {
  step: number;
  errorMessage: string;
  errorAction?: ReactNode;
  message: string;
  printUrl: URL | null;
}

export const LabelCreationStepper = ({ step, errorMessage, errorAction, message, printUrl }: LabelCreationStepperProps) => {
  if (printUrl) return null;

  return (
    <Box p={2}>
      {step >= -1 ? (
        <Box p={2}>
          <Stepper activeStep={step}>
            <Step key={1}>
              <StepLabel>Validace</StepLabel>
            </Step>
            <Step key={2}>
              <StepLabel>Vytvoření zásilek</StepLabel>
            </Step>
            <Step key={3}>
              <StepLabel>Příprava etiket</StepLabel>
            </Step>
          </Stepper>
        </Box>
      ) : null}
      {errorMessage ? <Alert severity="warning" action={errorAction}>{errorMessage.split(/\r?\n/g).reduce((acc, item,i) => {
        if (acc.length)
          acc.push(<br key={'br-' + i}/>)
        acc.push(item);
        return acc;
      }, [] as any[])}</Alert> : null}
      {message ? <Alert severity="success">{message}</Alert> : null}
    </Box>
  );
};
