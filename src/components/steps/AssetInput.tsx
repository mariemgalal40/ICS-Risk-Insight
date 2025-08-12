import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Database, Shield } from "lucide-react";
import { AssetData } from "../RiskAssessmentStepper";
import { dataService, AssetInfo } from "@/services/dataService";

interface AssetInputProps {
  assetData: AssetData;
  setAssetData: (data: AssetData) => void;
}

export const AssetInput: React.FC<AssetInputProps> = ({
  assetData,
  setAssetData,
}) => {
  const [availableAssets, setAvailableAssets] = useState<AssetInfo[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<AssetInfo | null>(null);

  useEffect(() => {
    const assets = dataService.getAssets();
    console.log("Assets loaded in AssetInput:", assets);
    setAvailableAssets(assets);
  }, []);

  const handleAssetChange = (assetId: string) => {
    const asset = availableAssets.find((a) => a.id === assetId);
    if (asset) {
      setSelectedAsset(asset);
      setAssetData({
        id: asset.id,
        name: asset.name,
        type: "ics-asset",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Asset Selection
        </h2>
        <p className="text-muted-foreground">
          Select the ICS asset you want to assess for cybersecurity risks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              Asset Selection
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="assetSelect" className="text-sm font-medium">
                Available Assets *
              </Label>
              <Select value={assetData.id} onValueChange={handleAssetChange}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select an asset" />
                </SelectTrigger>
                <SelectContent>
                  {availableAssets.length > 0 ? (
                    availableAssets.map((asset) => (
                      <SelectItem key={asset.id} value={asset.id}>
                        <div className="flex flex-col items-start">
                          <span className="font-medium">{asset.name}</span>
                          <span className="text-xs text-muted-foreground truncate max-w-64">
                            {asset.description}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-assets" disabled>
                      No assets available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                Choose from the available ICS assets
              </p>
            </div>
          </CardContent>
        </Card>

        {selectedAsset && (
          <Card className="shadow-elegant bg-muted/30">
            <CardHeader>
              <CardTitle className="text-primary">Asset Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <strong className="text-foreground">Name:</strong>
                  <span className="text-muted-foreground ml-2">
                    {selectedAsset.name}
                  </span>
                </div>
                <div>
                  <strong className="text-foreground">Asset ID:</strong>
                  <span className="text-muted-foreground ml-2">
                    {selectedAsset.id}
                  </span>
                </div>
                <div>
                  <strong className="text-foreground">Description:</strong>
                  <p className="text-muted-foreground text-sm mt-1">
                    {selectedAsset.description}
                  </p>
                </div>
                <div>
                  <strong className="text-foreground">
                    Available Tactics:
                  </strong>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {Object.keys(selectedAsset.possibleTechniques).map(
                      (tactic) => (
                        <span
                          key={tactic}
                          className="inline-block px-2 py-1 text-xs bg-primary/10 text-primary rounded"
                        >
                          {tactic}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {assetData.id && assetData.name && (
        <Card className="border-success/50 bg-success/5 shadow-elegant">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-success">
              <Shield className="h-5 w-5" />
              <span className="font-medium">Asset Selected:</span>
              <span className="text-foreground">{assetData.name}</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
