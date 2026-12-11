#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { EcrStack } from "../lib/ecr-stack";
import {MyEcsConstructStack} from "../lib/my_ecs_construct-stack";
import {CicdPipeline} from "../lib/cicd-Pipeline";

const app = new cdk.App();
// Github Change -> generate new JAR -> Docker image -> upload to AWS(ECR)

const ecrStack = new EcrStack(app, 'EcrStack');

const ecsStack = new MyEcsConstructStack( app,`EcsStack`, {
    ecrRepo: ecrStack.ecrRepo
});

const cicdPipeline = new CicdPipeline(app, 'CicdStack', {
    ecrRepo: ecrStack.ecrRepo,
    fargateService: ecsStack.fargateService
});