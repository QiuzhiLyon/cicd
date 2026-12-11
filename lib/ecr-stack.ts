import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import {MyEcsConstructStack} from "./my_ecs_construct-stack";
// import * as sqs from 'aws-cdk-lib/aws-sqs';
import { Repository } from 'aws-cdk-lib/aws-ecr';

export class EcrStack extends cdk.Stack {
  public readonly ecrRepo: Repository;

  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);
    this.ecrRepo = new Repository(this, "onlineshopping-repo10", {
      repositoryName: "onlineshopping-repo10",
    })
  }
}