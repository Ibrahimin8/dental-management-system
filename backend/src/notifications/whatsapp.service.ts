import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(
    WhatsAppService.name,
  );

  private readonly apiUrl =
    'https://graph.facebook.com/v23.0';

  /**
   * Send a WhatsApp text message using
   * Meta WhatsApp Cloud API.
   */
  async sendMessage(
    to: string,
    message: string,
  ) {
    const phoneNumberId =
      process.env.WHATSAPP_PHONE_NUMBER_ID;

    const accessToken =
      process.env.WHATSAPP_ACCESS_TOKEN;

    if (!phoneNumberId) {
      throw new InternalServerErrorException(
        'WHATSAPP_PHONE_NUMBER_ID is not configured.',
      );
    }

    if (!accessToken) {
      throw new InternalServerErrorException(
        'WHATSAPP_ACCESS_TOKEN is not configured.',
      );
    }

    /*
     * WhatsApp expects the recipient number
     * in international format without the + sign.
     *
     * Example:
     *
     * +251911234567
     *
     * becomes:
     *
     * 251911234567
     */
    const recipient = to
      .replace(/\s+/g, '')
      .replace(/^\+/, '');

    const url =
      `${this.apiUrl}/${phoneNumberId}/messages`;

    try {
      const response = await fetch(url, {
        method: 'POST',

        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          messaging_product: 'whatsapp',

          recipient_type: 'individual',

          to: recipient,

          type: 'text',

          text: {
            preview_url: false,
            body: message,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        this.logger.error(
          `WhatsApp API error: ${JSON.stringify(data)}`,
        );

        throw new InternalServerErrorException(
          data?.error?.message ||
            'Failed to send WhatsApp message.',
        );
      }

      this.logger.log(
        `WhatsApp message successfully sent to ${recipient}`,
      );

      return {
        success: true,
        recipient,
        channel: 'WHATSAPP',
        messageId:
          data?.messages?.[0]?.id ?? null,
      };
    } catch (error) {
      this.logger.error(
        `Failed to send WhatsApp message to ${recipient}`,
        error instanceof Error
          ? error.stack
          : String(error),
      );

      if (
        error instanceof
        InternalServerErrorException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Unable to send WhatsApp message.',
      );
    }
  }
}

