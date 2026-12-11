import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as ec2 from "aws-cdk-lib/aws-ec2";
import * as ecs from "aws-cdk-lib/aws-ecs";
import * as ecs_patterns from "aws-cdk-lib/aws-ecs-patterns";
import { IRepository } from "aws-cdk-lib/aws-ecr";
import * as rds from "aws-cdk-lib/aws-rds";
// import * as sqs from 'aws-cdk-lib/aws-sqs';

interface EcrStackProps extends cdk.StackProps {
    ecrRepo: IRepository; // <-- Add this
}

export class MyEcsConstructStack extends cdk.Stack {
    public readonly fargateService: ecs_patterns.ApplicationLoadBalancedFargateService;

    constructor(scope: Construct, id: string, props: EcrStackProps) {
        super(scope, id, props);

        const vpc = new ec2.Vpc(this, "MyVpc", {
            maxAzs: 3 // Default is all AZs in region
        });

        const cluster = new ecs.Cluster(this, "MyCluster", {
            vpc: vpc
        });

        const db = new rds.DatabaseInstance(this, 'OnlineShoppingDB', {
            engine: rds.DatabaseInstanceEngine.mysql({ version: rds.MysqlEngineVersion.VER_8_4_5 }),
            instanceType: ec2.InstanceType.of(ec2.InstanceClass.T3, ec2.InstanceSize.SMALL),
            vpc,
            credentials: rds.Credentials.fromPassword('rootroot', cdk.SecretValue.unsafePlainText('rootroot')),
            allocatedStorage: 20,
            databaseName: 'online_shopping',
            publiclyAccessible: true,
            vpcSubnets: { subnetType: ec2.SubnetType.PUBLIC },
        });

        db.connections.allowFromAnyIpv4(ec2.Port.tcp(3306), 'Allow public MySQL access');

        const usePipelineImage = this.node.tryGetContext('usePipelineImage') === 'true';

        const image = usePipelineImage
            ? ecs.ContainerImage.fromEcrRepository(props.ecrRepo, "latest")
            : ecs.ContainerImage.fromRegistry("amazon/amazon-ecs-sample");

        // Create a load-balanced Fargate service and make it public
        this.fargateService  = new ecs_patterns.ApplicationLoadBalancedFargateService(this, "MyFargateService", {
            cluster: cluster, // Required
            cpu: 512, // Default is 256
            desiredCount: 1, // Default is 1
            taskImageOptions: {
                containerName: "onlineshopping",
                image: image,
                containerPort: 80,
                environment: {
                    DB_HOST: db.dbInstanceEndpointAddress
                },
            },
            memoryLimitMiB: 1024, // Default is 512
            publicLoadBalancer: true // Default is true
        });

        // After defining the fargateService
        const scalableTarget = this.fargateService.service.autoScaleTaskCount({
            minCapacity: 2,
            maxCapacity: 4,
        });

// Scale based on average CPU utilization
        scalableTarget.scaleOnCpuUtilization('CpuScaling', {
            targetUtilizationPercent: 60, // Target CPU usage
            scaleInCooldown: cdk.Duration.seconds(30),
            scaleOutCooldown: cdk.Duration.seconds(60),
        });

        props.ecrRepo.grantPull(this.fargateService.taskDefinition.taskRole);
    }
}