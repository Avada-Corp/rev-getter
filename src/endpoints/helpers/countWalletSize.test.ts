import { countWalletSize } from "./countWalletSize";
import { StrategyInfo } from "../admin/getBotStrategyInfo";

describe("countWalletSize", () => {
  describe("Стратегия s4", () => {
    /**
     * Параметры стратегии s4:
     * - minDeposit = 400
     * - actualLeverage = 10
     * - botsCount = 15
     * - firstBotLeverage = "40"
     * - maxValue = 400 * 15 = 6000
     */
    const strategyS4: StrategyInfo = {
      strategy: {
        strategyId: "s4",
        minDeposit: 400,
        actualLeverage: 10,
      },
      botsCount: 15,
      firstBotLeverage: "40",
    };

    describe("Лонг позиции", () => {
      it("депозит 340 (< minDeposit) - должен вернуть 25%", () => {
        const result = countWalletSize(340, true, strategyS4);
        
        expect(result.percent).toBe("25.00");
        expect(result.abs_depo).toBeNull();
      });

      it("депозит 3200 (между minDeposit и maxValue) - должен вернуть 3.13%", () => {
        const result = countWalletSize(3200, true, strategyS4);
        
        expect(result.percent).toBe("3.13");
        expect(result.abs_depo).toBeNull();
      });

      it("депозит 12000 (> maxValue) - должен вернуть 1.67%", () => {
        const result = countWalletSize(12000, true, strategyS4);
        
        expect(result.percent).toBe("1.67");
        expect(result.abs_depo).toBeNull();
      });
    });

    describe("Шорт позиции", () => {
      it("депозит 340 (< minDeposit) - должен вернуть 85", () => {
        const result = countWalletSize(340, false, strategyS4);
        
        expect(result.percent).toBeNull();
        expect(result.abs_depo).toBe("85");
      });

      it("депозит 3200 (между minDeposit и maxValue) - должен вернуть 100", () => {
        const result = countWalletSize(3200, false, strategyS4);
        
        expect(result.percent).toBeNull();
        expect(result.abs_depo).toBe("100");
      });

      it("депозит 12000 (> maxValue) - должен вернуть 200", () => {
        const result = countWalletSize(12000, false, strategyS4);
        
        expect(result.percent).toBeNull();
        expect(result.abs_depo).toBe("200");
      });
    });
  });

  describe("Стратегия s2", () => {
    /**
     * Параметры стратегии s2:
     * - minDeposit = 1250
     * - actualLeverage = 5
     * - botsCount = 4
     * - firstBotLeverage = "50"
     * - maxValue = 1250 * 4 = 5000
     */
    const strategyS2: StrategyInfo = {
      strategy: {
        strategyId: "s2",
        minDeposit: 1250,
        actualLeverage: 5,
      },
      botsCount: 4,
      firstBotLeverage: "50",
    };

    describe("Лонг позиции", () => {
      it("депозит 850 (< minDeposit) - должен вернуть 10%", () => {
        const result = countWalletSize(850, true, strategyS2);
        
        expect(result.percent).toBe("10.00");
        expect(result.abs_depo).toBeNull();
      });

      it("депозит 2500 (между minDeposit и maxValue) - должен вернуть 5%", () => {
        const result = countWalletSize(2500, true, strategyS2);
        
        expect(result.percent).toBe("5.00");
        expect(result.abs_depo).toBeNull();
      });

      it("депозит 8000 (> maxValue) - должен вернуть 2.5%", () => {
        const result = countWalletSize(8000, true, strategyS2);
        
        expect(result.percent).toBe("2.50");
        expect(result.abs_depo).toBeNull();
      });
    });

    describe("Шорт позиции", () => {
      it("депозит 850 (< minDeposit) - должен вернуть 85", () => {
        const result = countWalletSize(850, false, strategyS2);
        
        expect(result.percent).toBeNull();
        expect(result.abs_depo).toBe("85");
      });

      it("депозит 2500 (между minDeposit и maxValue) - должен вернуть 125", () => {
        const result = countWalletSize(2500, false, strategyS2);
        
        expect(result.percent).toBeNull();
        expect(result.abs_depo).toBe("125");
      });

      it("депозит 8000 (> maxValue) - должен вернуть 200", () => {
        const result = countWalletSize(8000, false, strategyS2);
        
        expect(result.percent).toBeNull();
        expect(result.abs_depo).toBe("200");
      });
    });
  });

  describe("Граничные случаи", () => {
    const strategyS2: StrategyInfo = {
      strategy: {
        strategyId: "s2",
        minDeposit: 1250,
        actualLeverage: 5,
      },
      botsCount: 4,
      firstBotLeverage: "50",
    };

    it("должен обработать строковый баланс", () => {
      const result = countWalletSize("2500", true, strategyS2);
      
      expect(result.percent).toBe("5.00");
      expect(result.abs_depo).toBeNull();
    });

    it("должен обработать невалидный баланс (NaN)", () => {
      const result = countWalletSize("invalid", true, strategyS2);
      
      expect(result.percent).toBeNull();
      expect(result.abs_depo).toBeNull();
    });

    it("должен обработать нулевой баланс", () => {
      const result = countWalletSize(0, true, strategyS2);
      
      expect(result.percent).toBe("10.00");
      expect(result.abs_depo).toBeNull();
    });

    it("должен обработать отрицательный баланс", () => {
      const result = countWalletSize(-1000, true, strategyS2);
      
      expect(result.percent).toBe("10.00");
      expect(result.abs_depo).toBeNull();
    });
  });

  describe("Точность на границах диапазонов", () => {
    const strategyS2: StrategyInfo = {
      strategy: {
        strategyId: "s2",
        minDeposit: 1250,
        actualLeverage: 5,
      },
      botsCount: 4,
      firstBotLeverage: "50",
    };

    it("баланс ровно равный minDeposit (1250)", () => {
      const resultLong = countWalletSize(1250, true, strategyS2);
      const resultShort = countWalletSize(1250, false, strategyS2);
      
      expect(resultLong.percent).toBe("10.00");
      expect(resultShort.abs_depo).toBe("125");
    });

    it("баланс чуть больше minDeposit (1251)", () => {
      const resultLong = countWalletSize(1251, true, strategyS2);
      const resultShort = countWalletSize(1251, false, strategyS2);
      
      // Должен использовать формулу для высокого баланса
      // percent = ((5 / 50) * 100 * 1250) / 1251 = 9.99...
      expect(resultLong.percent).toBe("9.99");
      expect(resultShort.abs_depo).toBe("125");
    });

    it("баланс ровно равный maxValue (5000)", () => {
      const resultLong = countWalletSize(5000, true, strategyS2);
      const resultShort = countWalletSize(5000, false, strategyS2);
      
      expect(resultLong.percent).toBe("2.50");
      expect(resultShort.abs_depo).toBe("125");
    });

    it("баланс чуть больше maxValue (5001)", () => {
      const resultLong = countWalletSize(5001, true, strategyS2);
      const resultShort = countWalletSize(5001, false, strategyS2);
      
      // Должен использовать longPercentAtMax
      expect(resultLong.percent).toBe("2.50");
      expect(resultShort.abs_depo).toBe("125");
    });
  });
});

