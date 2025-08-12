// import React, { useState } from "react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { FileText, Download, Shield, AlertTriangle } from "lucide-react";
// import { TechniqueData, AssetData, RiskScore } from "../RiskAssessmentStepper";
// import { dataService } from "@/services/dataService";

// interface MitigationReportProps {
//   assetData: AssetData;
//   selectedTechniques: TechniqueData[];
//   riskScores: RiskScore[];
// }

// interface AIPlanResponse {
//   ai_plan_text: string;
// }

// export const MitigationReport: React.FC<MitigationReportProps> = ({
//   assetData,
//   selectedTechniques,
//   riskScores,
// }) => {
//   const [loadingAI, setLoadingAI] = useState(false);
//   const [loadingPDF, setLoadingPDF] = useState(false);
//   const [aiPlan, setAiPlan] = useState<AIPlanResponse | null>(null);
//   const [error, setError] = useState<string | null>(null);

//   const getRiskLevel = (score: number): { level: string; color: string } => {
//     if (score >= 20) return { level: "Critical", color: "text-red-600" };
//     if (score >= 15) return { level: "High", color: "text-orange-600" };
//     if (score >= 10) return { level: "Medium", color: "text-yellow-600" };
//     if (score >= 5) return { level: "Low", color: "text-blue-600" };
//     return { level: "Very Low", color: "text-green-600" };
//   };

//   const sortedRiskScores = [...riskScores].sort((a, b) => b.score - a.score);
//   const averageRisk =
//     riskScores.length > 0
//       ? riskScores.reduce((sum, rs) => sum + rs.score, 0) / riskScores.length
//       : 0;

//   // Backend base URL (adjust if needed)
//   const BASE_URL = "http://localhost:8000";

//   // Generate AI mitigation plan
//   const generateAiPlan = async () => {
//     setLoadingAI(true);
//     setError(null);
//     setAiPlan(null);
//     try {
//       const response = await fetch(`${BASE_URL}/generate-mitigation-plan`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           asset: assetData,
//           techniques: selectedTechniques,
//           riskScores: sortedRiskScores,
//           averageRisk,
//         }),
//       });
//       if (!response.ok) throw new Error("Failed to generate mitigation plan");
//       const data: AIPlanResponse = await response.json();
//       setAiPlan(data);
//     } catch (err) {
//       setError(String(err));
//     } finally {
//       setLoadingAI(false);
//     }
//   };

//   // Download PDF report
//   const downloadPdfReport = async () => {
//     setLoadingPDF(true);
//     setError(null);
//     try {
//       const response = await fetch(`${BASE_URL}/generate-pdf-report`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           asset: assetData,
//           techniques: selectedTechniques,
//           riskScores: sortedRiskScores,
//           averageRisk,
//         }),
//       });
//       if (!response.ok) throw new Error("Failed to generate PDF");
//       const blob = await response.blob();
//       const url = window.URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = url;
//       a.download = `risk-assessment-${assetData.name.replace(/\s+/g, "-")}.pdf`;
//       document.body.appendChild(a);
//       a.click();
//       a.remove();
//       window.URL.revokeObjectURL(url);
//     } catch (err) {
//       setError(String(err));
//     } finally {
//       setLoadingPDF(false);
//     }
//   };

//   const exportReport = () => {
//     const reportData = {
//       asset: assetData,
//       techniques: selectedTechniques,
//       riskScores: sortedRiskScores,
//       averageRisk,
//       timestamp: new Date().toISOString(),
//     };

//     const dataStr = JSON.stringify(reportData, null, 2);
//     const dataUri =
//       "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);

//     const exportFileName = `risk-assessment-${assetData.name.replace(
//       /\s+/g,
//       "-"
//     )}-${new Date().toISOString().split("T")[0]}.json`;

//     const linkElement = document.createElement("a");
//     linkElement.setAttribute("href", dataUri);
//     linkElement.setAttribute("download", exportFileName);
//     linkElement.click();
//   };

//   return (
//     <div className="space-y-6">
//       <div>
//         <h2 className="text-2xl font-bold text-foreground mb-2">
//           Risk Assessment Report
//         </h2>
//         <p className="text-muted-foreground">
//           Comprehensive risk analysis and mitigation recommendations for{" "}
//           <strong>{assetData.name}</strong>.
//         </p>
//       </div>

//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         <Card className="lg:col-span-2 shadow-elegant">
//           <CardHeader>
//             <CardTitle className="flex items-center gap-2">
//               <AlertTriangle className="h-5 w-5 text-primary" />
//               Risk Analysis Summary
//             </CardTitle>
//           </CardHeader>
//           <CardContent>
//             <div className="space-y-4">
//               <div className="flex justify-between items-center p-4 bg-gradient-subtle rounded-lg">
//                 <span className="font-medium">Asset:</span>
//                 <span>{assetData.name}</span>
//               </div>
//               <div className="flex justify-between items-center p-4 bg-gradient-subtle rounded-lg">
//                 <span className="font-medium">Techniques Assessed:</span>
//                 <span>{selectedTechniques.length}</span>
//               </div>
//               <div className="flex justify-between items-center p-4 bg-gradient-subtle rounded-lg">
//                 <span className="font-medium">Average Risk Score:</span>
//                 <Badge className={getRiskLevel(averageRisk).color}>
//                   {averageRisk.toFixed(1)} - {getRiskLevel(averageRisk).level}
//                 </Badge>
//               </div>
//             </div>
//           </CardContent>
//         </Card>

//         <Card className="shadow-elegant">
//           <CardHeader>
//             <CardTitle className="flex flex-col gap-2">
//               <span className="flex items-center gap-2">
//                 <FileText className="h-5 w-5 text-primary" />
//                 Export Report
//               </span>

//               <Button
//                 onClick={exportReport}
//                 className="w-full"
//                 variant="hero"
//                 disabled={loadingAI || loadingPDF}
//               >
//                 <Download className="h-4 w-4 mr-2" />
//                 Download JSON Report
//               </Button>

//               <Button
//                 onClick={generateAiPlan}
//                 className="w-full"
//                 variant="secondary"
//                 disabled={loadingAI || loadingPDF}
//               >
//                 {loadingAI
//                   ? "Generating AI Mitigation Plan..."
//                   : "Generate AI Mitigation Plan"}
//               </Button>

//               <Button
//                 onClick={downloadPdfReport}
//                 className="w-full"
//                 variant="secondary"
//                 disabled={loadingAI || loadingPDF}
//               >
//                 {loadingPDF ? "Generating PDF..." : "Download PDF Report"}
//               </Button>

//               {error && (
//                 <p className="text-red-600 mt-2 text-sm">Error: {error}</p>
//               )}
//             </CardTitle>
//           </CardHeader>
//           <CardContent>
//             <p className="text-xs text-muted-foreground mt-2">
//               Export complete risk assessment data in JSON format, generate
//               AI-based mitigation plans, or download a detailed PDF report.
//             </p>
//           </CardContent>
//         </Card>
//       </div>

//       {aiPlan && (
//         <Card className="shadow-elegant">
//           <CardHeader>
//             <CardTitle>AI-Generated Mitigation Plan</CardTitle>
//           </CardHeader>
//           <CardContent>
//             <pre className="whitespace-pre-wrap">{aiPlan.ai_plan_text}</pre>
//           </CardContent>
//         </Card>
//       )}

//       <Card className="shadow-elegant">
//         <CardHeader>
//           <CardTitle>Detailed Risk Scores</CardTitle>
//         </CardHeader>
//         <CardContent>
//           <div className="space-y-4">
//             {sortedRiskScores.map((riskScore) => {
//               const technique = selectedTechniques.find(
//                 (t) => t.id === riskScore.techniqueId
//               );
//               const riskLevel = getRiskLevel(riskScore.score);
//               const mitigations = dataService.getMitigations(
//                 riskScore.techniqueId
//               );

//               return (
//                 <Card
//                   key={riskScore.techniqueId}
//                   className="border border-border/50"
//                 >
//                   <CardContent className="p-4">
//                     <div className="flex justify-between items-start mb-3">
//                       <div>
//                         <h4 className="font-medium text-foreground">
//                           {technique?.name}
//                         </h4>
//                         <p className="text-sm text-muted-foreground">
//                           {technique?.tactic}
//                         </p>
//                       </div>
//                       <Badge className={riskLevel.color}>
//                         {riskLevel.level} ({riskScore.score})
//                       </Badge>
//                     </div>

//                     <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
//                       <div>
//                         <span className="font-medium">Likelihood:</span>{" "}
//                         {riskScore.likelihood}/5
//                       </div>
//                       <div>
//                         <span className="font-medium">Impact:</span>{" "}
//                         {riskScore.impact}/5
//                       </div>
//                     </div>

//                     <div>
//                       <h5 className="font-medium text-sm mb-2 flex items-center gap-1">
//                         <Shield className="h-4 w-4" />
//                         Recommended Mitigations:
//                       </h5>
//                       <ul className="text-sm text-muted-foreground space-y-1">
//                         {mitigations.length === 0 && (
//                           <li>No mitigations available</li>
//                         )}
//                         {mitigations.map((mitigation, index) => (
//                           <li key={index} className="flex flex-col gap-1">
//                             <span className="text-primary font-semibold">
//                               • {mitigation.name}
//                             </span>
//                             <span className="text-xs italic">
//                               {mitigation.description}
//                             </span>
//                           </li>
//                         ))}
//                       </ul>
//                     </div>
//                   </CardContent>
//                 </Card>
//               );
//             })}
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// };

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Shield, AlertTriangle } from "lucide-react";
import { TechniqueData, AssetData, RiskScore } from "../RiskAssessmentStepper";
import { dataService } from "@/services/dataService";

interface MitigationReportProps {
  assetData: AssetData;
  selectedTechniques: TechniqueData[];
  riskScores: RiskScore[];
}

interface AIPlanResponse {
  ai_plan_text: string;
}

export const MitigationReport: React.FC<MitigationReportProps> = ({
  assetData,
  selectedTechniques,
  riskScores,
}) => {
  const [loadingPDF, setLoadingPDF] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getRiskLevel = (score: number): { level: string; color: string } => {
    if (score >= 20) return { level: "Critical", color: "text-red-600" };
    if (score >= 15) return { level: "High", color: "text-orange-600" };
    if (score >= 10) return { level: "Medium", color: "text-yellow-600" };
    if (score >= 5) return { level: "Low", color: "text-blue-600" };
    return { level: "Very Low", color: "text-green-600" };
  };

  const sortedRiskScores = [...riskScores].sort((a, b) => b.score - a.score);
  const averageRisk =
    riskScores.length > 0
      ? riskScores.reduce((sum, rs) => sum + rs.score, 0) / riskScores.length
      : 0;

  // Backend base URL (adjust if needed)
  const BASE_URL = "http://localhost:8000";

  // Download PDF report
  const downloadPdfReport = async () => {
    setLoadingPDF(true);
    setError(null);
    try {
      const response = await fetch(`${BASE_URL}/generate-pdf-report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          asset: assetData,
          techniques: selectedTechniques,
          riskScores: sortedRiskScores,
          averageRisk,
        }),
      });
      if (!response.ok) throw new Error("Failed to generate PDF");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `risk-assessment-${assetData.name.replace(/\s+/g, "-")}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoadingPDF(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Risk Assessment Report
        </h2>
        <p className="text-muted-foreground">
          Comprehensive risk analysis and mitigation recommendations for{" "}
          <strong>{assetData.name}</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-primary" />
              Risk Analysis Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-gradient-subtle rounded-lg">
                <span className="font-medium">Asset:</span>
                <span>{assetData.name}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-gradient-subtle rounded-lg">
                <span className="font-medium">Techniques Assessed:</span>
                <span>{selectedTechniques.length}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-gradient-subtle rounded-lg">
                <span className="font-medium">Average Risk Score:</span>
                <Badge className={getRiskLevel(averageRisk).color}>
                  {averageRisk.toFixed(1)} - {getRiskLevel(averageRisk).level}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex flex-col gap-2">
              <span className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Export Report
              </span>

              {/* Only show the PDF download button now */}
              <Button
                onClick={downloadPdfReport}
                className="w-full"
                variant="secondary"
                disabled={loadingPDF}
              >
                {loadingPDF
                  ? "Generating PDF..."
                  : "Generate The Mitigation Plan"}
              </Button>

              {error && (
                <p className="text-red-600 mt-2 text-sm">Error: {error}</p>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground mt-2">
              Download a detailed PDF report of the risk assessment.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Removed AI-Generated Mitigation Plan UI */}

      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle>Detailed Risk Scores</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sortedRiskScores.map((riskScore) => {
              const technique = selectedTechniques.find(
                (t) => t.id === riskScore.techniqueId
              );
              const riskLevel = getRiskLevel(riskScore.score);
              const mitigations = dataService.getMitigations(
                riskScore.techniqueId
              );

              return (
                <Card
                  key={riskScore.techniqueId}
                  className="border border-border/50"
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-medium text-foreground">
                          {technique?.name}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {technique?.tactic}
                        </p>
                      </div>
                      <Badge className={riskLevel.color}>
                        {riskLevel.level} ({riskScore.score})
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                      <div>
                        <span className="font-medium">Likelihood:</span>{" "}
                        {riskScore.likelihood}/5
                      </div>
                      <div>
                        <span className="font-medium">Impact:</span>{" "}
                        {riskScore.impact}/5
                      </div>
                    </div>

                    <div>
                      <h5 className="font-medium text-sm mb-2 flex items-center gap-1">
                        <Shield className="h-4 w-4" />
                        Recommended Mitigations:
                      </h5>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {mitigations.length === 0 && (
                          <li>No mitigations available</li>
                        )}
                        {mitigations.map((mitigation, index) => (
                          <li key={index} className="flex flex-col gap-1">
                            <span className="text-primary font-semibold">
                              • {mitigation.name}
                            </span>
                            <span className="text-xs italic">
                              {mitigation.description}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
