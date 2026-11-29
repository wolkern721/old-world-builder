import React, { useState } from "react";
import { FormattedMessage } from "react-intl";
import { useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import classNames from "classnames";

import { Dialog } from "../../components/dialog";
import { Spinner } from "../../components/spinner";
import { closeRulesIndex } from "../../state/rules-index";

import { getRuleData } from "./rules-map";
import "./RulesIndex.css";

const KISLEV_RULE_KEYS = new Set([
  "fatalistic",
  "fatalistic (kislev)",
  "hardy northerners",
  "glorious charge",
  "overseers",
  "ice sisterhood",
  "daemon hunter",
  "streltsi weapon",
  "streltsi weapons",
  "frost bows",
  "frost glaives",
  "ice aura",
  "phalanx of praag",
  "convent warden",
  "massive",
  "trained for war",
  "stable firing platform",
  "little grom",
  "little grom cannon",
  "rebound",
  "impactful",
  "frozen claws and fangs",
  "frosted hide",
  "aetheric frost aura",
  "ice elemental",
  "bound by magic",
  "tsarina's guards",
  "prayers of ursun",
  "tunic of the court",
]);

const renderWeaponStats = (stats) => {
  if (!Array.isArray(stats) || stats.length === 0) return null;
  const firstRow = stats[0];
  if (!firstRow || typeof firstRow !== "object") return null;

  const isWeaponProfile =
    "Range" in firstRow || "AP" in firstRow || "Special Rules" in firstRow;

  if (!isWeaponProfile) return null;

  return (
    <table className="rules-index__weapon-table">
      <thead>
      <tr>
        {"Name" in firstRow && <th>Arme</th>}
        {"Range" in firstRow && <th>Portée</th>}
        {"S" in firstRow && <th>Force</th>}
        {"AP" in firstRow && <th>PA</th>}
        {"Special Rules" in firstRow && <th>Règles Spéciales</th>}
      </tr>
      </thead>
      <tbody>
      {stats.map((row, index) => (
        <tr key={index}>
          {"Name" in firstRow && <td>{row?.Name ?? ""}</td>}
          {"Range" in firstRow && <td>{row?.Range ?? ""}</td>}
          {"S" in firstRow && <td>{row?.S ?? ""}</td>}
          {"AP" in firstRow && <td>{row?.AP ?? ""}</td>}
          {"Special Rules" in firstRow && (
            <td>{row?.["Special Rules"] ?? ""}</td>
          )}
        </tr>
      ))}
      </tbody>
    </table>
  );
};

const renderCustomWeaponStats = (weaponStats) => {
  if (!Array.isArray(weaponStats) || weaponStats.length === 0) return null;
  const firstRow = weaponStats[0];
  if (!firstRow || typeof firstRow !== "object") return null;

  const columns = Object.keys(firstRow);
  if (columns.length === 0) return null;

  return (
    <div
      className="rules-weapon-stats"
      style={{
        marginTop: "12px",
        overflowX: "auto",
        borderRadius: "6px",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        backgroundColor: "rgba(255, 255, 255, 0.05)",
      }}
    >
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "0.92em",
          color: "#f3f4f6",
        }}
      >
        <thead>
        <tr style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}>
          {columns.map((col) => (
            <th
              key={col}
              style={{
                textAlign: "left",
                padding: "8px 10px",
                borderBottom: "1px solid rgba(255, 255, 255, 0.22)",
                color: "#ffffff",
                fontWeight: 600,
              }}
            >
              {col}
            </th>
          ))}
        </tr>
        </thead>
        <tbody>
        {weaponStats.map((row, idxRow) => (
          <tr
            key={idxRow}
            style={{
              backgroundColor:
                idxRow % 2 === 1
                  ? "rgba(255, 255, 255, 0.025)"
                  : "transparent",
            }}
          >
            {columns.map((col) => (
              <td
                key={col}
                style={{
                  padding: "8px 10px",
                  borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
                  color: "#e5e7eb",
                }}
              >
                {row?.[col] ?? ""}
              </td>
            ))}
          </tr>
        ))}
        </tbody>
      </table>
    </div>
  );
};

export const RulesIndex = () => {
  const { open, activeRule } = useSelector((state) => state.rulesIndex);
  const [isLoading, setIsLoading] = useState(true);
  const { listId } = useParams();
  const list = useSelector((state) =>
    state.lists.find(({ id }) => listId === id),
  );
  const listArmyComposition = list?.armyComposition || list?.army;
  const dispatch = useDispatch();

  const handleClose = () => {
    setIsLoading(true);
    dispatch(closeRulesIndex());
  };

  const ruleData = getRuleData(activeRule, listArmyComposition);
  const normalizedRule = (activeRule || "").trim().toLowerCase();
  const isKislevEntry =
    ruleData?.page === "AJ: Kislev" ||
    Boolean(ruleData?.weaponStats) ||
    KISLEV_RULE_KEYS.has(normalizedRule);

  const isNonKislevMagicItem =
    typeof ruleData?.url === "string" &&
    ruleData.url.startsWith("magic-item/") &&
    !isKislevEntry;

  const ruleDescription = isNonKislevMagicItem
    ? undefined
    : ruleData?.description;
  const weaponStatsTable = renderWeaponStats(ruleData?.stats);
  const customWeaponStatsTable = renderCustomWeaponStats(ruleData?.weaponStats);
  const ruleUrl = ruleData?.url;

  const hasLocalContent = Boolean(
    ruleDescription || weaponStatsTable || customWeaponStatsTable,
  );

  return (
    <Dialog open={open} onClose={handleClose}>
      {hasLocalContent ? (
        <div
          className="rules-index__local-rule"
          style={{ color: "#f3f4f6", padding: "4px 2px" }}
        >
          {activeRule && (
            <h3 style={{ marginTop: 0, marginBottom: "8px", color: "#ffffff" }}>
              {activeRule}
            </h3>
          )}
          {ruleData?.page && (
            <p
              className="rules-index__page"
              style={{ marginTop: 0, marginBottom: "8px", color: "#d1d5db" }}
            >
              <strong>Source :</strong> {ruleData.page}
            </p>
          )}
          {weaponStatsTable}
          {ruleDescription && (
            <p
              className="rules-index__description"
              style={{
                marginTop: 0,
                marginBottom: "10px",
                color: "#e5e7eb",
                lineHeight: 1.45,
              }}
            >
              {ruleDescription}
            </p>
          )}
          {customWeaponStatsTable}
        </div>
      ) : ruleUrl ? (
        <>
          <iframe
            onLoad={() => setIsLoading(false)}
            className={classNames(
              "rules-index__iframe",
              !isLoading && "rules-index__iframe--show",
            )}
            src={ruleUrl}
            title="Warhammer: The Old World Online Rules Index"
            height="500"
            width="700"
          />
          {isLoading && <Spinner className="rules-index__spinner" />}
        </>
      ) : (
        <p>
          <FormattedMessage id="editor.noRuleFound" />
        </p>
      )}
    </Dialog>
  );
};