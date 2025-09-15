import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface CommissionDetailsProps {
  totalGpv: number;
}

export function CommissionDetails({ totalGpv }: CommissionDetailsProps) {
  const supervisorBonusThreshold = 650000;
  const supervisorBonusAmount = 700;
  const progress = Math.min((totalGpv / supervisorBonusThreshold) * 100, 100);
  const hasBonus = totalGpv >= supervisorBonusThreshold;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Commissions & Bonuses</CardTitle>
        <CardDescription>Your current earnings and bonus progress.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
            <h3 className="font-semibold">Executive Commission</h3>
            <p className="text-3xl font-bold font-headline text-primary">S/ 2,450.75</p>
            <p className="text-xs text-muted-foreground">Based on your individual POS sales and transactions.</p>
        </div>
        <div className="space-y-2">
          <h3 className="font-semibold">Supervisor Bonus Progress</h3>
          <Progress value={progress} className="w-full" />
          <div className="flex justify-between text-sm">
            <p>S/ {totalGpv.toLocaleString()}</p>
            <p className="text-muted-foreground">S/ {supervisorBonusThreshold.toLocaleString()}</p>
          </div>
          {hasBonus ? (
             <p className="text-sm font-semibold text-accent-foreground bg-accent/50 rounded-md p-2 text-center">
             Congratulations! You've earned the S/ {supervisorBonusAmount} bonus!
           </p>
          ) : (
            <p className="text-sm text-muted-foreground text-center">
              You are S/ {(supervisorBonusThreshold - totalGpv).toLocaleString()} away from the S/ {supervisorBonusAmount} bonus.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
