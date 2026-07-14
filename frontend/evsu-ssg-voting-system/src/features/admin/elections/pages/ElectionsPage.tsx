import ElectionControlPanel from "../components/ElectionControlPanel";
import Header from "../components/Header";
import ElectionsList from "../components/ElectionsList";
import { useElections } from "../hooks/useElections";
import { useEffect, useState } from "react";
import type { Election } from "../api/electionsApi";
import { electionsApi } from "../api/electionsApi";
import { BackgroundElectionProvider } from "../../../../shared/contexts/BackgroundElectionContext";
import styles from "./ElectionsPage.module.css";

export default function ElectionsPage() {
  const {
    elections,
    loading,
    error,
    fetchElections,
    page,
    totalPages,
    nextPage,
    prevPage,
    getBackgroundElection,
    editElection,
    deleteElection,
    activateElection,
    deactivateElection,
    setBackgroundElection,
  } = useElections();

  const [backgroundElection, setBackgroundElectionState] =
    useState<Election | null>(null);

  const [activatedElection, setActivatedElection] = useState<Election | null>(
    null
  );

  const refreshAll = async () => {
    await fetchElections(page);
    try {
      const activated = await electionsApi.getActivated();
      setActivatedElection(activated);
    } catch {
      setActivatedElection(null);
    }
    try {
      const bg = await getBackgroundElection();
      if (bg) setBackgroundElectionState(bg);
    } catch {
      setBackgroundElectionState(null);
    }
  };

  const handleActivate = async (id: number) => {
    await activateElection(id);
    await refreshAll();
  };

  const handleDeactivate = async (id: number) => {
    await deactivateElection(id);
    await refreshAll();
  };

  useEffect(() => {
    void refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const activated = elections.find((e) => e.isActivated);
    if (activated) setActivatedElection(activated);
  }, [elections]);

  return (
    <BackgroundElectionProvider>
      <div className={styles.container}>
        <Header />

        <div className={styles.section}>
          <ElectionControlPanel
            activatedElection={activatedElection}
            backgroundElection={backgroundElection}
            elections={elections}
            loading={loading}
            onActivate={handleActivate}
            onDeactivate={handleDeactivate}
          />
        </div>

        <div className={styles.section}>
          <ElectionsList
            elections={elections}
            loading={loading}
            error={error}
            page={page}
            totalPages={totalPages}
            onNext={nextPage}
            onPrev={prevPage}
            onRefresh={fetchElections}
            onEditElection={editElection}
            onDeleteElection={deleteElection}
            onActivateElection={activateElection}
            onDeactivateElection={deactivateElection}
            onSetBackground={setBackgroundElection}
          />
        </div>
      </div>
    </BackgroundElectionProvider>
  );
}