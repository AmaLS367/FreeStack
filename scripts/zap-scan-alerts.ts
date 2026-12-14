interface ZapAlert {
  alertRef?: string;
  name: string;
  url: string;
}

export function isExpectedLocalArdCorsAlert(alert: ZapAlert, targetUrl: string): boolean {
  if (
    alert.alertRef !== '10098' ||
    alert.name !== 'Cross-Domain Misconfiguration' ||
    !/^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::|\/|$)/i.test(targetUrl)
  ) {
    return false;
  }

  try {
    const target = new URL(targetUrl);
    const alertUrl = new URL(alert.url);
    return (
      alertUrl.origin === target.origin &&
      alertUrl.pathname === '/.well-known/ard.json'
    );
  } catch {
    return false;
  }
}
