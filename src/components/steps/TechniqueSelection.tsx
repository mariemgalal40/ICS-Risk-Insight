import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, Target, Plus, X } from "lucide-react";
import { TechniqueData, AssetData } from "../RiskAssessmentStepper";
import { dataService } from "@/services/dataService";

interface TechniqueSelectionProps {
  selectedTechniques: TechniqueData[];
  setSelectedTechniques: (techniques: TechniqueData[]) => void;
  assetData: AssetData;
}

export const TechniqueSelection: React.FC<TechniqueSelectionProps> = ({
  selectedTechniques,
  setSelectedTechniques,
  assetData,
}) => {
  const [selectedTactic, setSelectedTactic] = useState<string>("");
  const [selectedTechnique, setSelectedTechnique] = useState<string>("");
  const [availableTactics, setAvailableTactics] = useState<string[]>([]);
  const [availableTechniques, setAvailableTechniques] = useState<TechniqueData[]>([]);

  useEffect(() => {
    if (assetData.id) {
      const tactics = dataService.getTacticsForAsset(assetData.id);
      setAvailableTactics(tactics);
      setSelectedTactic("");
      setSelectedTechnique("");
    }
  }, [assetData.id]);

  useEffect(() => {
    if (selectedTactic && assetData.id) {
      const techniques = dataService.getTechniquesForAssetAndTactic(assetData.id, selectedTactic);
      setAvailableTechniques(techniques);
      setSelectedTechnique("");
    } else {
      setAvailableTechniques([]);
    }
  }, [selectedTactic, assetData.id]);

  const addTechnique = () => {
    if (selectedTactic && selectedTechnique) {
      const technique = availableTechniques.find(
        (t) => t.id === selectedTechnique
      );
      if (
        technique &&
        !selectedTechniques.find((st) => st.id === technique.id)
      ) {
        setSelectedTechniques([...selectedTechniques, technique]);
        setSelectedTechnique("");
      }
    }
  };

  const removeTechnique = (techniqueId: string) => {
    setSelectedTechniques(
      selectedTechniques.filter((t) => t.id !== techniqueId)
    );
  };

  if (!assetData.id) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Technique & Tactic Selection
          </h2>
          <p className="text-muted-foreground">
            Please select an asset first to view available techniques and tactics.
          </p>
        </div>
        <Card className="shadow-elegant">
          <CardContent className="p-8 text-center">
            <Shield className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
            <p className="text-muted-foreground">
              Asset selection is required to proceed
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Technique & Tactic Selection
        </h2>
        <p className="text-muted-foreground">
          Select MITRE ATT&CK techniques and tactics for <strong>{assetData.name}</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Add Techniques
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="tactic" className="text-sm font-medium">
                Select Tactic
              </Label>
              <Select value={selectedTactic} onValueChange={setSelectedTactic}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Choose a tactic" />
                </SelectTrigger>
                <SelectContent>
                  {availableTactics.map((tactic) => (
                    <SelectItem key={tactic} value={tactic}>
                      {tactic}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="technique" className="text-sm font-medium">
                Select Technique
              </Label>
              <Select
                value={selectedTechnique}
                onValueChange={setSelectedTechnique}
                disabled={!selectedTactic}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue
                    placeholder={
                      selectedTactic
                        ? "Choose a technique"
                        : "Select a tactic first"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {availableTechniques.map((technique) => (
                    <SelectItem key={technique.id} value={technique.id}>
                      <div className="flex flex-col items-start">
                        <span className="font-medium">{technique.name}</span>
                        <span className="text-xs text-muted-foreground truncate max-w-64">
                          {technique.description}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={addTechnique}
              disabled={!selectedTactic || !selectedTechnique}
              className="w-full"
              variant="hero"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Technique
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-accent" />
              Selected Techniques ({selectedTechniques.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedTechniques.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Shield className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No techniques selected yet</p>
                <p className="text-sm">
                  Choose techniques from the dropdown to get started
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {selectedTechniques.map((technique) => (
                  <Card key={technique.id} className="border border-border/50">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge
                              variant="outline"
                              className="text-primary border-primary"
                            >
                              {technique.id}
                            </Badge>
                            <Badge variant="secondary" className="text-accent">
                              {technique.tactic}
                            </Badge>
                          </div>
                          <h4 className="font-medium text-foreground mb-1">
                            {technique.name}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {technique.description}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTechnique(technique.id)}
                          className="ml-2 text-destructive hover:text-destructive-foreground hover:bg-destructive"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {selectedTechniques.length > 0 && (
        <Card className="border-success/50 bg-success/5 shadow-elegant">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-success">
              <Target className="h-5 w-5" />
              <span className="font-medium">
                {selectedTechniques.length} technique
                {selectedTechniques.length > 1 ? "s" : ""} selected for
                assessment
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};