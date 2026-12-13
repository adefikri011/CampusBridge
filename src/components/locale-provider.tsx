"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { NextIntlClientProvider } from "next-intl";
import englishMessages from "@/messages/en.json";
import indonesianMessages from "@/messages/id.json";

export type InterfaceLocale = "id" | "en";

const messages = {
  id: indonesianMessages,
  en: englishMessages,
};
const localeStorageKey = "campusbridge.interface-language";
const localeChangeEvent = "campusbridge:locale-change";

type LocaleContextValue = {
  locale: InterfaceLocale;
  setLocale: (locale: InterfaceLocale) => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

function subscribeToLocaleChanges(onChange: () => void) {
  window.addEventListener(localeChangeEvent, onChange);
  window.addEventListener("storage", onChange);

  return () => {
    window.removeEventListener(localeChangeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getLocaleSnapshot(): InterfaceLocale {
  return window.localStorage.getItem(localeStorageKey) === "en" ? "en" : "id";
}

function getServerLocaleSnapshot(): InterfaceLocale {
  return "id";
}

export function LocaleProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = useSyncExternalStore(
    subscribeToLocaleChanges,
    getLocaleSnapshot,
    getServerLocaleSnapshot,
  );
  const setLocale = useCallback((nextLocale: InterfaceLocale) => {
    window.localStorage.setItem(localeStorageKey, nextLocale);
    window.dispatchEvent(new Event(localeChangeEvent));
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const contextValue = useMemo(
    () => ({ locale, setLocale }),
    [locale, setLocale],
  );

  return (
    <LocaleContext.Provider value={contextValue}>
      <NextIntlClientProvider
        locale={locale}
        messages={messages[locale]}
        timeZone="UTC"
      >
        {children}
      </NextIntlClientProvider>
    </LocaleContext.Provider>
  );
}

export function useInterfaceLocale() {
  const context = useContext(LocaleContext);

  if (!context) {
    throw new Error("useInterfaceLocale must be used within LocaleProvider.");
  }

  return context;
}
