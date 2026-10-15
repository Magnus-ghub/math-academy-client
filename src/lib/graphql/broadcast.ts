import { gql } from "@apollo/client";

export const GET_BROADCASTS = gql`
  query GetBroadcasts {
    getBroadcasts {
      id
      message
      mediaType
      audience
      groupName
      total
      sent
      failed
      status
      finishedAt
      createdAt
    }
  }
`;

export const SEND_BROADCAST = gql`
  mutation SendBroadcast($input: BroadcastInput!) {
    sendBroadcast(input: $input) {
      id
      total
      status
    }
  }
`;
