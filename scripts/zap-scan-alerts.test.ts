import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isExpectedLocalArdCorsAlert } from './zap-scan-alerts';

describe('ZAP expected local alerts', () => {
  it('ignores only the cross-domain finding on the public ARD manifest', () => {
    const alert = {
      alertRef: '10098',
      name: 'Cross-Domain Misconfiguration',
      url: 'http://localhost:3000/.well-known/ard.json',
    };

    assert.equal(isExpectedLocalArdCorsAlert(alert, 'http://localhost:3000'), true);
    assert.equal(
      isExpectedLocalArdCorsAlert(
        { ...alert, url: 'http://localhost:3000/api/offers' },
        'http://localhost:3000'
      ),
      false
    );
    assert.equal(
      isExpectedLocalArdCorsAlert(
        { ...alert, alertRef: '10099' },
        'http://localhost:3000'
      ),
      false
    );
    assert.equal(isExpectedLocalArdCorsAlert(alert, 'https://freestack.ai.studio'), false);
  });
});
