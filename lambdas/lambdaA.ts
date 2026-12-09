/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event, EventType, VenueType} from "../shared/types";
import { createDDbDocClient } from "../shared/db";
import { SQSHandler } from "aws-lambda";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  for (const record of event.Records) {
    const newEvent: Event = JSON.parse(record.Sns.Message);
    const attributes = record.Sns.MessageAttributes;

    if (newEvent.capacity <= 0) {
    throw new Error("Invalid capacity for event " + newEvent.id);
    }
    
    const item: DBEventItem = {
      id: newEvent.id,
      title: newEvent.title,
      capacity: newEvent.capacity,
      ticketPrice: newEvent.ticketPrice,
      venueType: attributes.venue_type.Value as VenueType,
      eventType: attributes.event_type.Value as EventType,
    };

    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: item,
      })
    );
  }
};
