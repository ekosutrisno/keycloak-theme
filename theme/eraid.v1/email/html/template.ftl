<#macro emailLayout>
<!DOCTYPE html>
<html>
    <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500&display=swap" rel="stylesheet">
        <title>${realmName} Account</title>
        <!--[if mso]><style type="text/css">body, table, td, a { font-family: 'Roboto', sans-serif !important; }</style><![endif]-->
    </head>

    <body style="font-family: 'Roboto', sans-serif; margin: 0px; padding: 0px; background-color: #f9f9f9;">
        <table role="presentation" style="width: 100%; border-collapse: collapse; border: 0px; border-spacing: 0px; font-family: 'Roboto', sans-serif;">
            <tbody>
                <tr>
                    <td align="center" style="background-size: cover;background-repeat:no-repeat;background-position:top center; padding: 50px 10px;">
                        <table role="presentation" style="max-width: 600px; border-collapse: separate; border: 0px; border-spacing: 0px; text-align: left;">
                            <tbody>
                                <tr>
                                    <td style="background-color: white; border-radius: 10px; padding: 20px; border: 1.5px solid #ECECEC;box-shadow: 0 0px 25px rgba(44, 44, 44, 0.1);">
                                        <div >
                                            <div style="color: rgb(0, 0, 0); text-align: left;">
                                                <h1 style="margin: 1rem 0; font-size: 16px;">${realmName} Account</h1>
                                                <p style="font-size: 14px;">Hello,</p>
                                                
                                                <div style="font-size: 14px;"><#nested></div>

                                                <p style="padding-bottom: 8px; margin-top: 10px; font-size: 14px; line-height: 120%;">
                                                    Thank you for choosing ${realmName}!
                                                </p>
                                                
                                                <p style="padding-bottom: 8px; font-size: 14px;">Best regards,<br>The ${realmName} Team</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>
            </tbody>
        </table>
    </body>
</html>
</#macro>
