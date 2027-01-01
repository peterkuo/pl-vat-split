'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "pl-vat-split",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "PL",
    "jurisdiction": "PL-National-KAS",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Ministerstwo Finansów / Krajowa Administracja Skarbowa (Ustawa o VAT)",
    "officialUrl": "https://www.podatki.gov.pl/vat/bezpieczna-transakcja/mechanizm-podzielonej-platnosci-mpp/",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Warsaw",
    "sources": [
      "ISAP / Sejm RP — Ustawa z dnia 11 marca 2004 r. o podatku od towarów i usług (Art. 41, Art. 146ef, Art. 108a ust. 1a, Art. 113 ust. 1 & 9, Załącznik nr 15)",
      "Podatki.gov.pl (Ministerstwo Finansów) — Mechanizm podzielonej płatności (MPP / Split Payment, B2B, Załącznik nr 15, próg > 15 000 zł brutto)",
      "Podatki.gov.pl (Ministerstwo Finansów) — Zwolnienie podmiotowe z VAT (Art. 113: 240 000 zł netto od 2026-01-01 / 200 000 zł w 2025 r.)"
    ],
    "exclusions": [
      "Single-rate PLN invoice simulation only; excludes mixed-rate multi-line invoices, foreign currency NBP conversion, reverse-charge/import VAT, and special margin schemes"
    ],
    "assumptions": [
      "All PLN monetary calculations use exact integer grosze (1 PLN = 100 groszy) rounded half-up (HALF_UP / r2) per Polish VAT Act",
      "Mandatory MPP triggers when B2B = yes, Annex 15 = yes, invoice gross strictly exceeds PLN 15,000.00 (> 15,000.00 PLN), and VAT > 0"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "pl-vat-split-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "pl2026"
    },
    {
      "id": "pl-vat-split-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "pl2026"
    }
  ],
  "format": {
    "currency": "PLN",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "amountPln",
      "type": "money",
      "min": "0",
      "max": "100000000000",
      "default": "20000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "calcDirection",
      "type": "enum",
      "options": [
        "netToGross",
        "grossToNet"
      ],
      "default": "netToGross",
      "privacy": "private",
      "required": true
    },
    {
      "id": "vatRatePct",
      "type": "enum",
      "options": [
        "23",
        "8",
        "5",
        "0"
      ],
      "default": "23",
      "privacy": "private",
      "required": true
    },
    {
      "id": "isB2B",
      "type": "enum",
      "options": [
        "yes",
        "no"
      ],
      "default": "yes",
      "privacy": "private",
      "required": true
    },
    {
      "id": "isAnnex15",
      "type": "enum",
      "options": [
        "yes",
        "no"
      ],
      "default": "yes",
      "privacy": "private",
      "required": true
    },
    {
      "id": "exemptionYear",
      "type": "enum",
      "options": [
        "2026",
        "2025"
      ],
      "default": "2026",
      "privacy": "private",
      "required": true
    },
    {
      "id": "ytdNetPln",
      "type": "money",
      "min": "0",
      "max": "100000000000",
      "default": "160000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "activeDays",
      "type": "integer",
      "min": "1",
      "max": "365",
      "default": "365",
      "privacy": "private",
      "required": true
    },
    {
      "id": "excludedSector",
      "type": "enum",
      "options": [
        "no",
        "yes"
      ],
      "default": "no",
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "mppMandatory23",
      "kind": "synthetic",
      "values": {
        "amountPln": "20000.00",
        "calcDirection": "netToGross",
        "vatRatePct": "23",
        "isB2B": "yes",
        "isAnnex15": "yes",
        "exemptionYear": "2026",
        "ytdNetPln": "160000.00",
        "activeDays": "365",
        "excludedSector": "no"
      }
    },
    {
      "id": "cliff1500001",
      "kind": "synthetic",
      "values": {
        "amountPln": "15000.01",
        "calcDirection": "grossToNet",
        "vatRatePct": "23",
        "isB2B": "yes",
        "isAnnex15": "yes",
        "exemptionYear": "2026",
        "ytdNetPln": "160000.00",
        "activeDays": "365",
        "excludedSector": "no"
      }
    },
    {
      "id": "reduced8Build",
      "kind": "synthetic",
      "values": {
        "amountPln": "20000.00",
        "calcDirection": "netToGross",
        "vatRatePct": "8",
        "isB2B": "yes",
        "isAnnex15": "yes",
        "exemptionYear": "2026",
        "ytdNetPln": "180000.00",
        "activeDays": "365",
        "excludedSector": "no"
      }
    },
    {
      "id": "exportZero0",
      "kind": "synthetic",
      "values": {
        "amountPln": "20000.00",
        "calcDirection": "netToGross",
        "vatRatePct": "0",
        "isB2B": "yes",
        "isAnnex15": "yes",
        "exemptionYear": "2026",
        "ytdNetPln": "100000.00",
        "activeDays": "365",
        "excludedSector": "no"
      }
    }
  ],
  "params": {
    "pl2026": {
      "mppThresholdGrosze": "1500000",
      "exemption2026Grosze": "24000000",
      "exemption2025Grosze": "20000000",
      "daysInYear": "365"
    }
  },
  "nodes": [
    {
      "id": "isNetToGross",
      "op": "logic.eq",
      "args": [
        "$in.calcDirection",
        "netToGross"
      ]
    },
    {
      "id": "isRate23",
      "op": "logic.eq",
      "args": [
        "$in.vatRatePct",
        "23"
      ]
    },
    {
      "id": "isRate8",
      "op": "logic.eq",
      "args": [
        "$in.vatRatePct",
        "8"
      ]
    },
    {
      "id": "isRate5",
      "op": "logic.eq",
      "args": [
        "$in.vatRatePct",
        "5"
      ]
    },
    {
      "id": "rate5Or0",
      "op": "logic.if",
      "args": [
        "$n.isRate5",
        {
          "int": "5"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rate8OrBelow",
      "op": "logic.if",
      "args": [
        "$n.isRate8",
        {
          "int": "8"
        },
        "$n.rate5Or0"
      ]
    },
    {
      "id": "vatRateNum",
      "op": "logic.if",
      "args": [
        "$n.isRate23",
        {
          "int": "23"
        },
        "$n.rate8OrBelow"
      ]
    },
    {
      "id": "divisor100PlusRate",
      "op": "math.add",
      "args": [
        {
          "int": "100"
        },
        "$n.vatRateNum"
      ]
    },
    {
      "id": "ntgVat",
      "op": "math.mulDivRound",
      "args": [
        "$in.amountPln",
        "$n.vatRateNum",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ntgGross",
      "op": "math.add",
      "args": [
        "$in.amountPln",
        "$n.ntgVat"
      ]
    },
    {
      "id": "gtnNet",
      "op": "math.mulDivRound",
      "args": [
        "$in.amountPln",
        {
          "int": "100"
        },
        "$n.divisor100PlusRate"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "gtnVat",
      "op": "math.sub",
      "args": [
        "$in.amountPln",
        "$n.gtnNet"
      ]
    },
    {
      "id": "netGrosze",
      "op": "logic.if",
      "args": [
        "$n.isNetToGross",
        "$in.amountPln",
        "$n.gtnNet"
      ]
    },
    {
      "id": "vatGrosze",
      "op": "logic.if",
      "args": [
        "$n.isNetToGross",
        "$n.ntgVat",
        "$n.gtnVat"
      ]
    },
    {
      "id": "grossGrosze",
      "op": "logic.if",
      "args": [
        "$n.isNetToGross",
        "$n.ntgGross",
        "$in.amountPln"
      ]
    },
    {
      "id": "settlementAccountGrosze",
      "op": "math.add",
      "args": [
        "$n.netGrosze",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "vatAccountGrosze",
      "op": "math.add",
      "args": [
        "$n.vatGrosze",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isB2BBool",
      "op": "logic.eq",
      "args": [
        "$in.isB2B",
        "yes"
      ]
    },
    {
      "id": "isAnnex15Bool",
      "op": "logic.eq",
      "args": [
        "$in.isAnnex15",
        "yes"
      ]
    },
    {
      "id": "over15k",
      "op": "logic.gt",
      "args": [
        "$n.grossGrosze",
        "$p.mppThresholdGrosze"
      ]
    },
    {
      "id": "exact15k",
      "op": "logic.eq",
      "args": [
        "$n.grossGrosze",
        "$p.mppThresholdGrosze"
      ]
    },
    {
      "id": "hasVat",
      "op": "logic.gt",
      "args": [
        "$n.vatGrosze",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "b2bAndAnnex15",
      "op": "logic.and",
      "args": [
        "$n.isB2BBool",
        "$n.isAnnex15Bool"
      ]
    },
    {
      "id": "overAndVat",
      "op": "logic.and",
      "args": [
        "$n.over15k",
        "$n.hasVat"
      ]
    },
    {
      "id": "mppMandatory",
      "op": "logic.and",
      "args": [
        "$n.b2bAndAnnex15",
        "$n.overAndVat"
      ]
    },
    {
      "id": "notMandatory",
      "op": "logic.not",
      "args": [
        "$n.mppMandatory"
      ]
    },
    {
      "id": "b2bAndVat",
      "op": "logic.and",
      "args": [
        "$n.isB2BBool",
        "$n.hasVat"
      ]
    },
    {
      "id": "mppVoluntary",
      "op": "logic.and",
      "args": [
        "$n.notMandatory",
        "$n.b2bAndVat"
      ]
    },
    {
      "id": "isYear2026",
      "op": "logic.eq",
      "args": [
        "$in.exemptionYear",
        "2026"
      ]
    },
    {
      "id": "baseExemptionLimitGrosze",
      "op": "logic.if",
      "args": [
        "$n.isYear2026",
        "$p.exemption2026Grosze",
        "$p.exemption2025Grosze"
      ]
    },
    {
      "id": "effectiveExemptionLimitGrosze",
      "op": "math.mulDivRound",
      "args": [
        "$n.baseExemptionLimitGrosze",
        "$in.activeDays",
        "$p.daysInYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "projectedYtdNetGrosze",
      "op": "math.add",
      "args": [
        "$in.ytdNetPln",
        "$n.netGrosze"
      ]
    },
    {
      "id": "exemptionHeadroomGrosze",
      "op": "math.sub",
      "args": [
        "$n.effectiveExemptionLimitGrosze",
        "$n.projectedYtdNetGrosze"
      ]
    },
    {
      "id": "isExcludedSector",
      "op": "logic.eq",
      "args": [
        "$in.excludedSector",
        "yes"
      ]
    },
    {
      "id": "overExemptionLimit",
      "op": "logic.gt",
      "args": [
        "$n.projectedYtdNetGrosze",
        "$n.effectiveExemptionLimitGrosze"
      ]
    },
    {
      "id": "exemptionExceeded",
      "op": "logic.or",
      "args": [
        "$n.isExcludedSector",
        "$n.overExemptionLimit"
      ]
    },
    {
      "id": "exemptionUsageBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.projectedYtdNetGrosze",
        {
          "int": "10000"
        },
        "$n.effectiveExemptionLimitGrosze"
      ],
      "rounding": "HALF_UP"
    }
  ],
  "outputs": [
    {
      "id": "vatRateNum",
      "ref": "$n.vatRateNum",
      "type": "integer",
      "primary": false
    },
    {
      "id": "netGrosze",
      "ref": "$n.netGrosze",
      "type": "money",
      "primary": true
    },
    {
      "id": "vatGrosze",
      "ref": "$n.vatGrosze",
      "type": "money",
      "primary": true
    },
    {
      "id": "grossGrosze",
      "ref": "$n.grossGrosze",
      "type": "money",
      "primary": true
    },
    {
      "id": "settlementAccountGrosze",
      "ref": "$n.settlementAccountGrosze",
      "type": "money",
      "primary": false
    },
    {
      "id": "vatAccountGrosze",
      "ref": "$n.vatAccountGrosze",
      "type": "money",
      "primary": false
    },
    {
      "id": "over15k",
      "ref": "$n.over15k",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "exact15k",
      "ref": "$n.exact15k",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "mppMandatory",
      "ref": "$n.mppMandatory",
      "type": "boolean",
      "primary": true
    },
    {
      "id": "mppVoluntary",
      "ref": "$n.mppVoluntary",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "effectiveExemptionLimitGrosze",
      "ref": "$n.effectiveExemptionLimitGrosze",
      "type": "money",
      "primary": false
    },
    {
      "id": "projectedYtdNetGrosze",
      "ref": "$n.projectedYtdNetGrosze",
      "type": "money",
      "primary": false
    },
    {
      "id": "exemptionHeadroomGrosze",
      "ref": "$n.exemptionHeadroomGrosze",
      "type": "money",
      "primary": false
    },
    {
      "id": "exemptionExceeded",
      "ref": "$n.exemptionExceeded",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "exemptionUsageBps",
      "ref": "$n.exemptionUsageBps",
      "type": "integer",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
