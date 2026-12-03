import assert from "node:assert/strict";
import { calculateDrawdownRecovery } from "../src/lib/drawdownRecovery";

for (const [peak, remaining, loss, growth] of [
  [100000,80000,20,25], [100,50,50,100], [100,75,25,100/3],
  [100,100,0,0], [100,0,100,null], [1,0.8,20,25], [0.1,0.05,50,100],
] as const) {
  const result = calculateDrawdownRecovery(peak,remaining);
  assert.ok(result.ok);
  assert.ok(Math.abs(result.drawdown-loss)<1e-10);
  if(growth===null) assert.equal(result.recovery,null);
  else {
    assert.ok(result.recovery!==null && Math.abs(result.recovery-growth)<1e-10);
    assert.ok(Math.abs(remaining*(1+result.recovery/100)-peak)<Math.max(1,peak)*1e-12, 'Recovery reconstructs peak');
  }
}
for(const [peak,remaining] of [[0,0],[-1,0],[100,-1],[100,101],[NaN,1],[100,Infinity],[Infinity,100],[1e308,Number.MIN_VALUE]]) {
  assert.equal(calculateDrawdownRecovery(peak,remaining).ok,false,'Reject invalid or unrepresentable balances');
}
console.log('PASS drawdown/recovery examples, fractional values, zero balance, reconstruction and invalid/extreme inputs.');
