import * as XLSX from "xlsx";
import { TechniqueData } from "@/components/RiskAssessmentStepper";

export interface AssetInfo {
  id: string;
  name: string;
  description: string;
  possibleTechniques: Record<string, string[]>;
}

export interface MitigationInfo {
  id: string;
  name: string;
  description: string;
}

export class DataService {
  private static instance: DataService;
  private assets: AssetInfo[] = [];
  private assetTechniques: Record<string, Record<string, string[]>> = {};
  private techniqueMitigationsMap: Record<string, MitigationInfo[]> = {};
  private techniqueNameToIdMap: Record<string, string> = {};

  private constructor() {}

  public static getInstance(): DataService {
    if (!DataService.instance) {
      DataService.instance = new DataService();
    }
    return DataService.instance;
  }

  public async loadDefaultExcel(): Promise<void> {
    try {
      const response = await fetch(
        "/ics-attack-v17.1-techniques-mitigations-with-description.xlsx"
      );
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);

      const buffer = await response.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });

      // Load assets sheet
      const assetsSheet = workbook.Sheets["assets"];
      if (!assetsSheet) throw new Error("Missing 'assets' sheet");
      const assetsJson: any[] = XLSX.utils.sheet_to_json(assetsSheet);

      this.assets = assetsJson.map((row) => {
        let possibleTechniques: Record<string, string[]> = {};
        try {
          const techniquesData = row["Possible Techniques by Tactic"];
          if (techniquesData && typeof techniquesData === "string") {
            possibleTechniques = JSON.parse(techniquesData);
          } else if (techniquesData && typeof techniquesData === "object") {
            possibleTechniques = techniquesData;
          }
        } catch {
          possibleTechniques = {};
        }
        return {
          id: row["ID"] || row["STIX ID"] || `asset-${Date.now()}`,
          name: row["name"] || "Unknown Asset",
          description: row["description"] || "",
          possibleTechniques,
        };
      });

      this.assets.forEach((asset) => {
        this.assetTechniques[asset.id] = asset.possibleTechniques;
      });

      // Load Technique-Mitigation Mapping sheet
      const mitigationSheet = workbook.Sheets["Technique-Mitigation Mapping"];
      this.techniqueMitigationsMap = {};
      this.techniqueNameToIdMap = {};

      if (mitigationSheet) {
        const mitigationRows: any[] = XLSX.utils.sheet_to_json(mitigationSheet);
        mitigationRows.forEach((row) => {
          const techniqueId = row["Technique ID"] || row["Technique ID"];
          const techniqueName = row["Technique Name"] || row["Technique Name"];
          if (
            techniqueId &&
            techniqueName &&
            !this.techniqueNameToIdMap[techniqueName]
          ) {
            this.techniqueNameToIdMap[techniqueName] = techniqueId;
          }

          if (!techniqueId) return;

          const mitigation: MitigationInfo = {
            id: row["Mitigation ID"] || row["Mitigation ID"] || "",
            name: row["Mitigation Name"] || row["Mitigation Name"] || "",
            description:
              row["Mitigation Description"] ||
              row["Mitigation Description"] ||
              "",
          };

          if (!this.techniqueMitigationsMap[techniqueId]) {
            this.techniqueMitigationsMap[techniqueId] = [];
          }
          this.techniqueMitigationsMap[techniqueId].push(mitigation);
        });
      }
    } catch (error) {
      console.error("Failed to load Excel file:", error);
      throw error;
    }
  }

  public getAssets(): AssetInfo[] {
    return this.assets;
  }

  public getTacticsForAsset(assetId: string): string[] {
    const asset = this.assets.find((a) => a.id === assetId);
    if (!asset || !asset.possibleTechniques) return [];
    return Object.keys(asset.possibleTechniques);
  }

  public getTechniquesForAssetAndTactic(
    assetId: string,
    tactic: string
  ): TechniqueData[] {
    const asset = this.assets.find((a) => a.id === assetId);
    if (
      !asset ||
      !asset.possibleTechniques ||
      !asset.possibleTechniques[tactic]
    )
      return [];

    return asset.possibleTechniques[tactic].map((techName) => {
      const techId =
        this.techniqueNameToIdMap[techName] || `unknown-${techName}`;
      return {
        id: techId,
        name: techName,
        tactic: tactic,
        description: `${techName} technique for ${tactic} tactic`,
      };
    });
  }

  public calculateRisk(scores: number[], weights?: number[]): number {
    if (scores.length === 0) return 0;

    if (weights && weights.length === scores.length) {
      const weightedSum = scores.reduce(
        (sum, score, idx) => sum + score * weights[idx],
        0
      );
      const totalWeight = weights.reduce((sum, w) => sum + w, 0);
      return Math.round((weightedSum / totalWeight) * 10) / 10;
    } else {
      const total = scores.reduce((sum, score) => sum + score, 0);
      return Math.round((total / scores.length) * 10) / 10;
    }
  }

  public getMitigations(techniqueId: string): MitigationInfo[] {
    return this.techniqueMitigationsMap[techniqueId] || [];
  }
}

export const dataService = DataService.getInstance();
