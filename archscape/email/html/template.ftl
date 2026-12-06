<#--
  The HTML email frame: the realm's name as a wordmark, then the message in a white card on a
  light grey page, set like the sign-in pages (system fonts, neutral greys, 12px corners).
  Every message body is Keycloak's own and already localised, so the frame adds no words of its
  own. Each body carries at most one link, its action, which the style block draws as a dark
  button; clients that drop <style> still show an ordinary underlined link.
-->
<#macro emailLayout>
<!DOCTYPE html>
<html>
    <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta name="color-scheme" content="light">
        <title>${realmName}</title>
        <style type="text/css">
            .kc-email-body p { margin: 0 0 14px; }
            .kc-email-body p:last-child { margin-bottom: 0; }
            .kc-email-body a {
                display: inline-block;
                padding: 9px 16px;
                color: #ffffff !important;
                background-color: #171717;
                border-radius: 8px;
                font-weight: 500;
                text-decoration: none;
            }
        </style>
    </head>

    <body style="margin: 0; padding: 0; background-color: #fafafa;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #fafafa; border-collapse: collapse;">
            <tr>
                <td align="center" style="padding: 40px 16px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 480px; border-collapse: separate; text-align: start;">
                        <tr>
                            <td style="padding: 0 4px 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; font-size: 15px; font-weight: 600; color: #0a0a0a;">
                                ${realmName}
                            </td>
                        </tr>
                        <tr>
                            <td class="kc-email-body" style="padding: 28px; background-color: #ffffff; border: 1px solid #e5e5e5; border-radius: 12px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; font-size: 14px; line-height: 22px; color: #404040;">
                                <#nested>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
</html>
</#macro>
