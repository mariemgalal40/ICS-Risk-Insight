import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calculator, AlertTriangle, TrendingUp } from 'lucide-react';
import { TechniqueData, AssetData, RiskScore } from '../RiskAssessmentStepper';

interface RiskScoringProps {
  selectedTechniques: TechniqueData[];
  assetData: AssetData;
  riskScores: RiskScore[];
  setRiskScores: (scores: RiskScore[]) => void;
}

export const RiskScoring: React.FC<RiskScoringProps> = ({
  selectedTechniques,
  assetData,
  riskScores,
  setRiskScores,
}) => {
  const [currentScores, setCurrentScores] = useState<Record<string, { likelihood: number; impact: number }>>({});

  useEffect(() => {
    const initialScores: Record<string, { likelihood: number; impact: number }> = {};
    selectedTechniques.forEach(technique => {
      const existingScore = riskScores.find(score => score.techniqueId === technique.id);
      if (existingScore) {
        initialScores[technique.id] = {
          likelihood: existingScore.likelihood,
          impact: existingScore.impact
        };
      } else {
        initialScores[technique.id] = { likelihood: 3, impact: 3 };
      }
    });
    setCurrentScores(initialScores);
  }, [selectedTechniques, riskScores]);

  const updateScore = (techniqueId: string, type: 'likelihood' | 'impact', value: number) => {
    setCurrentScores(prev => ({
      ...prev,
      [techniqueId]: {
        ...prev[techniqueId],
        [type]: value
      }
    }));
  };

  const calculateRisk = (likelihood: number, impact: number): number => {
    return Math.round((likelihood * impact) * 10) / 10;
  };

  const getRiskLevel = (score: number): { level: string; color: string } => {
    if (score >= 20) return { level: 'Critical', color: 'text-red-600' };
    if (score >= 15) return { level: 'High', color: 'text-orange-600' };
    if (score >= 10) return { level: 'Medium', color: 'text-yellow-600' };
    if (score >= 5) return { level: 'Low', color: 'text-blue-600' };
    return { level: 'Very Low', color: 'text-green-600' };
  };

  const saveScores = () => {
    const newScores: RiskScore[] = selectedTechniques.map(technique => {
      const scores = currentScores[technique.id] || { likelihood: 3, impact: 3 };
      return {
        techniqueId: technique.id,
        likelihood: scores.likelihood,
        impact: scores.impact,
        score: calculateRisk(scores.likelihood, scores.impact),
        asset: assetData.name
      };
    });
    setRiskScores(newScores);
  };

  const averageRisk = riskScores.length > 0 
    ? riskScores.reduce((sum, score) => sum + score.score, 0) / riskScores.length
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Risk Scoring</h2>
        <p className="text-muted-foreground">
          Rate the likelihood and impact of each selected technique for <strong>{assetData.name}</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {selectedTechniques.map((technique) => {
          const scores = currentScores[technique.id] || { likelihood: 3, impact: 3 };
          const riskScore = calculateRisk(scores.likelihood, scores.impact);
          const riskLevel = getRiskLevel(riskScore);

          return (
            <Card key={technique.id} className="shadow-elegant">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-primary" />
                    <span>{technique.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-primary border-primary">
                      {technique.tactic}
                    </Badge>
                    <Badge className={riskLevel.color}>
                      {riskLevel.level} ({riskScore})
                    </Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm font-medium">
                    Likelihood (1-5): {scores.likelihood}
                  </Label>
                  <Slider
                    value={[scores.likelihood]}
                    onValueChange={(value) => updateScore(technique.id, 'likelihood', value[0])}
                    max={5}
                    min={1}
                    step={1}
                    className="mt-2"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Very Unlikely</span>
                    <span>Very Likely</span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">
                    Impact (1-5): {scores.impact}
                  </Label>
                  <Slider
                    value={[scores.impact]}
                    onValueChange={(value) => updateScore(technique.id, 'impact', value[0])}
                    max={5}
                    min={1}
                    step={1}
                    className="mt-2"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Minimal Impact</span>
                    <span>Severe Impact</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex justify-between items-center">
        <Button
          onClick={saveScores}
          variant="hero"
          className="flex items-center gap-2"
        >
          <Calculator className="h-4 w-4" />
          Calculate Risk Scores
        </Button>

        {riskScores.length > 0 && (
          <Card className="p-4 bg-gradient-subtle">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <span className="font-medium">Average Risk Score:</span>
              <Badge className={getRiskLevel(averageRisk).color}>
                {averageRisk.toFixed(1)} - {getRiskLevel(averageRisk).level}
              </Badge>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};