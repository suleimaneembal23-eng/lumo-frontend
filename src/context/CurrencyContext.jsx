import { createContext, useState, useContext } from "react";

export const CurrencyContext = createContext();

const EUR_TO_XOF = 655.957;

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState("EUR");

  const currencies = [
    { code: "EUR", symbol: "€", name: "Euro (Portugal)" },
    { code: "XOF", symbol: "FCFA", name: "Franco CFA" }
  ];

  // Formata preço na moeda selecionada (base em EUR)
  const formatPrice = (value) => {
    if (value === undefined || value === null || isNaN(Number(value))) return "";

    const num = Number(value);
    if (currency === "XOF") {
      const converted = Math.round(num * EUR_TO_XOF);
      return `${converted.toLocaleString("de-DE")} FCFA`;
    }

    return `${num.toLocaleString("pt-PT", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })} €`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, currencies }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency deve ser usado dentro de um CurrencyProvider");
  }
  return context;
};
