import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { DecisionRecord, HarvestBatch, Role, StorageRecord, User } from "../types";
import {
  batches as initialBatches,
  decisionHistory as initialDecisions,
  storageRecords as initialStorage,
  users as initialUsers,
} from "../data/mockData";

type AppState = {
  role: Role;
  setRole: (role: Role) => void;
  batches: HarvestBatch[];
  addBatch: (batch: HarvestBatch) => void;
  updateBatch: (batch: HarvestBatch) => void;
  storageRecords: StorageRecord[];
  saveStorageRecord: (record: StorageRecord) => void;
  decisions: DecisionRecord[];
  addDecision: (decision: DecisionRecord) => void;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  toast: string;
  notify: (message: string) => void;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>(() => {
    const storedRole = localStorage.getItem("agrisense-role");
    return storedRole === "farmer" ||
      storedRole === "cooperative" ||
      storedRole === "extension" ||
      storedRole === "admin"
      ? storedRole
      : "farmer";
  });
  const [batches, setBatches] = useState(initialBatches);
  const [storageRecords, setStorageRecords] = useState(initialStorage);
  const [decisions, setDecisions] = useState(initialDecisions);
  const [users, setUsers] = useState(initialUsers);
  const [toast, setToast] = useState("");

  const setRole = (next: Role) => {
    localStorage.setItem("agrisense-role", next);
    setRoleState(next);
  };
  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  };
  const value = useMemo(
    () => ({
      role,
      setRole,
      batches,
      addBatch: (batch: HarvestBatch) => setBatches((current) => [batch, ...current]),
      updateBatch: (batch: HarvestBatch) =>
        setBatches((current) => current.map((item) => (item.id === batch.id ? batch : item))),
      storageRecords,
      saveStorageRecord: (record: StorageRecord) =>
        setStorageRecords((current) =>
          current.some((item) => item.id === record.id)
            ? current.map((item) => (item.id === record.id ? record : item))
            : [record, ...current],
        ),
      decisions,
      addDecision: (decision: DecisionRecord) => setDecisions((current) => [decision, ...current]),
      users,
      setUsers,
      toast,
      notify,
    }),
    [role, batches, storageRecords, decisions, users, toast],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}
