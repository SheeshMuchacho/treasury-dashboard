import { OverviewPage } from "~/features/overview/overview-page";
import { TransactionModal } from "~/features/overview/components/transcation-modal";


export default function IndexRoute() {
  return (
    <>
      <OverviewPage />
      <TransactionModal />
    </>
  );
}