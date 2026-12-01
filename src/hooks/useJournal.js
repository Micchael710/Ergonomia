import { useCallback, useEffect, useRef, useState } from 'react';
import {
  emptyJournal,
  JOURNAL_KEY,
  readJournal,
  withJournalLock,
  writeJournal,
} from '../domain/storage.js';

function initialize() {
  try {
    return { journal: readJournal(), storageOk: true };
  } catch {
    return { journal: emptyJournal, storageOk: false };
  }
}

export function useJournal() {
  const [snapshot, setSnapshot] = useState(initialize);
  const current = useRef(snapshot);

  const publish = useCallback((next) => {
    current.current = next;
    setSnapshot(next);
  }, []);

  const update = useCallback(
    (change) =>
      withJournalLock(() => {
        const previous = current.current;
        let journal = previous.journal;
        let storageReadable = true;
        try {
          const saved = readJournal();
          if (previous.storageOk) journal = saved;
        } catch {
          storageReadable = false;
        }

        const next = change(journal);
        let storageOk = storageReadable;
        if (next && storageReadable) {
          try {
            writeJournal(next);
          } catch {
            storageOk = false;
          }
        }
        if (!next) storageOk = storageOk && previous.storageOk;
        if (
          next ||
          journal !== previous.journal ||
          storageOk !== previous.storageOk
        ) {
          publish({ journal: next ?? journal, storageOk });
        }
        return { applied: Boolean(next), saved: storageOk };
      }),
    [publish],
  );

  useEffect(() => {
    const sync = (event) => {
      if (
        (event.key !== JOURNAL_KEY && event.key !== null) ||
        !current.current.storageOk
      )
        return;
      publish(initialize());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [publish]);

  return { ...snapshot, update };
}
