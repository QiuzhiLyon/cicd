# Welcome to your CDK TypeScript project

This is a blank project for CDK development with TypeScript.

The `cdk.json` file tells the CDK Toolkit how to execute your app.

## Useful commands

* `npm run build`   compile typescript to js
* `npm run watch`   watch for changes and compile
* `npm run test`    perform the jest unit tests
* `npx cdk deploy`  deploy this stack to your default AWS account/region
* `npx cdk diff`    compare deployed stack with current state
* `npx cdk synth`   emits the synthesized CloudFormation template


### Deployment:
First deploy (bootstrap):

cdk deploy EcsStack -c usePipelineImage=false

After pipeline succeeds:

cdk deploy CicdStack -c usePipelineImage=false

cdk deploy EcsStack -c usePipelineImage=true

## Workflow
GitHub (commit)
│
▼
CodePipeline ──► Source Stage
│
▼
CodePipeline ──► Build Stage (CodeBuild)
│       - docker build from source
│       - tag & push to ECR
│       - generate imagedefinitions.json
▼
CodePipeline ──► Deploy Stage (EcsDeployAction)
│       - read imagedefinitions.json
│       - update ECS task definition
▼
ECS Service ──► Running Tas