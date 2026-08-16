import React from 'react';
import { Cloud, ShieldCheck } from 'lucide-react';

export default function AwsStatusBadge({ awsStatus }) {
  if (!awsStatus) return null;

  const isCloud = awsStatus.awsMode === 'AWS_CLOUD_CONNECTED';

  return (
    <div className={`aws-badge ${isCloud ? 'cloud' : 'local'}`} title={`Region: ${awsStatus.region} | S3: ${awsStatus.s3Bucket} | DynamoDB: ${awsStatus.dynamoDbTable}`}>
      <span className={`dot ${isCloud ? 'amber' : 'green'}`}></span>
      <Cloud size={14} />
      <span>{isCloud ? 'AWS Cloud Mode' : 'AWS Emulation (Local)'}</span>
    </div>
  );
}
