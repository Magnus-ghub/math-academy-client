import { gql } from "@apollo/client";

export const GET_TOPICS = gql`
  query GetTopics($testType: TestType, $includeInactive: Boolean) {
    getTopics(testType: $testType, includeInactive: $includeInactive) {
      id
      section
      name
      testTypes
      tip
      orderIndex
      isActive
      cohortAccuracy
      cohortAttempts
      questionCount
    }
  }
`;

export const CREATE_TOPIC = gql`
  mutation CreateTopic($input: TopicInput!) {
    createTopic(input: $input) {
      id
    }
  }
`;

export const UPDATE_TOPIC = gql`
  mutation UpdateTopic($topicId: String!, $input: TopicUpdate!) {
    updateTopic(topicId: $topicId, input: $input) {
      id
      section
      name
      testTypes
      tip
      isActive
    }
  }
`;

export const DELETE_TOPIC = gql`
  mutation DeleteTopic($topicId: String!) {
    deleteTopic(topicId: $topicId)
  }
`;

export const BULK_CREATE_TOPICS = gql`
  mutation BulkCreateTopics($input: TopicBulkInput!) {
    bulkCreateTopics(input: $input) {
      created
      skipped
    }
  }
`;

export const RECOMPUTE_TOPIC_STATS = gql`
  mutation RecomputeTopicStats {
    recomputeTopicStats
  }
`;

export const GET_MY_TOPIC_ANALYSIS = gql`
  query GetMyTopicAnalysis {
    getMyTopicAnalysis {
      analyzedAnswers
      windowDays
      topics {
        topicId
        section
        name
        tip
        attempts
        correct
        score
        cohortAccuracy
        mastery
        trend
        practiceTests {
          testId
          testTitle
          testType
          questionCount
        }
      }
    }
  }
`;

export const ENSURE_TOPICS = gql`
  mutation EnsureTopics($testType: TestType!, $topics: [EnsureTopicInput!]!) {
    ensureTopics(testType: $testType, topics: $topics) {
      id
      section
      name
    }
  }
`;
